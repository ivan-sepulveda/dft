'use client'

// Page heading that takes focus when it appears. For screens that replace a
// form in place, where a screen reader would otherwise stay silent.
import { useEffect, useRef } from 'react'

export default function FocusHeading(props: React.ComponentProps<'h1'>) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    ref.current?.focus()
  }, [])

  return <h1 {...props} ref={ref} tabIndex={-1} />
}
