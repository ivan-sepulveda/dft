'use client'

// Top nav bar — browse/account menus when signed in, login/signup links when not.
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'

export default function Navbar() {
  const router = useRouter()
  const supabase = createClient()
  const tA11y = useTranslations('a11y')
  const tNav = useTranslations('nav')
  const tSightings = useTranslations('sightings')
  const tProfile = useTranslations('profile')
  const [username, setUsername] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUser() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          setUsername(null)
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', user.id)
          .single()

        if (profileError) {
          console.error('Failed to load profile:', profileError)
        }

        setUsername(profile?.username ?? null)
      } catch (err) {
        console.error('loadUser crashed:', err)
        setUsername(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadUser()
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <nav
      aria-label={tA11y('mainNav')}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 32px',
        borderBottom: '1px solid #333',
        background: '#111',
        color: '#fff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <Link
          href="/"
          style={{ fontWeight: 700, fontSize: '18px', color: '#fff', textDecoration: 'none' }}
        >
          Duty Hunter
        </Link>

        {!loading && username && (
          <NavMenu label={tNav('browse')} align="left">
            <Link href="/products" style={menuItemStyle}>
              {tNav('products')}
            </Link>
            <Link href="/airports" style={menuItemStyle}>
              {tNav('airports')}
            </Link>
            <Link href="/brands" style={menuItemStyle}>
              {tNav('brands')}
            </Link>
          </NavMenu>
        )}
      </div>

      <div>
        {loading ? null : username ? (
          <NavMenu
            label={username}
            accessibleName={tA11y('accountMenu', { username })}
            align="right"
          >
            <Link href="/sightings/new" style={menuItemStyle}>
              {tSightings('newSighting')}
            </Link>
            <Link href="/favorites" style={menuItemStyle}>
              {tNav('favorites')}
            </Link>
            <Link href="/profile/edit" style={menuItemStyle}>
              {tProfile('editProfileLink')}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              style={{
                ...menuItemStyle,
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer',
                color: '#b91c1c',
              }}
            >
              {tNav('logout')}
            </button>
          </NavMenu>
        ) : (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/login" style={{ fontSize: '14px', color: '#fff' }}>
              {tNav('login')}
            </Link>
            <Link href="/signup" style={{ fontSize: '14px', color: '#fff' }}>
              {tNav('signup')}
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

// Button that shows a list of links. Closes on Escape, on choosing an item,
// and when focus or a click moves outside it.
function NavMenu({
  label,
  accessibleName,
  align,
  children,
}: {
  label: string
  accessibleName?: string
  align: 'left' | 'right'
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    function handleOutside(e: Event) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('focusin', handleOutside)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('focusin', handleOutside)
    }
  }, [open])

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative' }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          buttonRef.current?.focus()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={accessibleName}
        onClick={() => setOpen((prev) => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'none',
          border: 'none',
          fontSize: '14px',
          fontWeight: 500,
          cursor: 'pointer',
          padding: '6px 10px',
          borderRadius: '8px',
          color: '#fff',
        }}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>

      {open && (
        <div
          id={menuId}
          onClick={() => setOpen(false)}
          style={{
            position: 'absolute',
            [align]: 0,
            top: '36px',
            background: '#fff',
            border: '1px solid #e5e5e5',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            minWidth: '160px',
            padding: '4px',
            zIndex: 1100,
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}

const menuItemStyle: React.CSSProperties = {
  display: 'block',
  padding: '10px 14px',
  fontSize: '14px',
  color: '#111',
  textDecoration: 'none',
}
