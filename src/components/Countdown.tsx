import { useEffect, useState } from 'react'
import { fCountdown } from '../utils'

// Renders a live hh mm ss countdown to a millisecond timestamp.
export default function Countdown({ to }: { to: number }) {
  const [, force] = useState(0)
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <>{fCountdown((to - Date.now()) / 1000)}</>
}
