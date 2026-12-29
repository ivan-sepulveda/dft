'use client'

// Searchable dropdown select, used for airport/product pickers. Follows the
// ARIA combobox pattern: focus stays in the input, arrow keys move through the
// options, Enter picks one, and Escape closes the list.
import { useEffect, useId, useState } from 'react'

type ComboboxOption = {
  id: string
  label: string
}

type ComboboxProps = {
  id: string
  options: ComboboxOption[]
  value: string
  onChange: (id: string) => void
  placeholder?: string
  noMatchesLabel?: string
  disabled?: boolean
  required?: boolean
}

export default function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder = 'Search…',
  noMatchesLabel = 'No matches',
  disabled = false,
  required = false,
}: ComboboxProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listboxId = useId()
  const optionId = (index: number) => `${listboxId}-${index}`

  useEffect(() => {
    // Keeps the visible input text in sync whenever `value` changes from
    // outside (e.g. the parent resets the selection) — distinct from the
    // user typing, which updates `query` directly in the input's onChange.
    const selected = options.find((o) => o.id === value)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(selected ? selected.label : '')
  }, [value, options])

  const filtered =
    query.trim() === ''
      ? options
      : options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))

  const isOpen = open && !disabled
  const hasMatches = filtered.length > 0

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleSelect(option: ComboboxOption) {
    onChange(option.id)
    setQuery(option.label)
    close()
  }

  function moveTo(index: number) {
    setOpen(true)
    setActiveIndex(index)
    // The list may only just be opening, so wait for it to render.
    requestAnimationFrame(() => {
      document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' })
    })
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' && hasMatches) {
      e.preventDefault()
      moveTo(activeIndex >= filtered.length - 1 ? 0 : activeIndex + 1)
    } else if (e.key === 'ArrowUp' && hasMatches) {
      e.preventDefault()
      moveTo(activeIndex <= 0 ? filtered.length - 1 : activeIndex - 1)
    } else if (e.key === 'Enter' && isOpen && filtered[activeIndex]) {
      e.preventDefault()
      handleSelect(filtered[activeIndex])
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault()
      close()
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && hasMatches}
        aria-controls={isOpen && hasMatches ? listboxId : undefined}
        aria-activedescendant={isOpen && filtered[activeIndex] ? optionId(activeIndex) : undefined}
        aria-required={required}
        autoComplete="off"
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
          setActiveIndex(-1)
          if (e.target.value === '') onChange('')
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: '15px',
          border: '1px solid var(--control-border)',
          borderRadius: '8px',
          boxSizing: 'border-box',
          background: '#1a1a1a',
          color: '#fff',
        }}
      />

      {isOpen && (
        <div
          // Keeps focus in the input while clicking or scrolling the list.
          onMouseDown={(e) => e.preventDefault()}
          style={{
            position: 'absolute',
            top: '44px',
            left: 0,
            right: 0,
            maxHeight: '240px',
            overflowY: 'auto',
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '8px',
            zIndex: 20,
          }}
        >
          {hasMatches ? (
            <div role="listbox" id={listboxId} aria-label={placeholder}>
              {filtered.map((option, index) => (
                <div
                  key={option.id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option.id === value}
                  onClick={() => handleSelect(option)}
                  onMouseMove={() => setActiveIndex(index)}
                  style={{
                    padding: '10px 12px',
                    fontSize: '14px',
                    color: '#fff',
                    cursor: 'pointer',
                    background:
                      index === activeIndex
                        ? '#3f3f3f'
                        : option.id === value
                          ? '#292929'
                          : 'transparent',
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
          ) : (
            <div
              aria-hidden="true"
              style={{ padding: '10px 12px', fontSize: '14px', color: '#aaa' }}
            >
              {noMatchesLabel}
            </div>
          )}
        </div>
      )}

      <p role="status" className="sr-only">
        {isOpen && !hasMatches ? noMatchesLabel : ''}
      </p>
    </div>
  )
}
