import { useEffect, useState } from 'react'

export default function Counter({ value, duration = 1500 }) {
  const [count, setCount] = useState(0)

  const text = String(value ?? '')
  const match = text.match(/-?[\d,]+(?:\.\d+)?/)

  useEffect(() => {
    if (!match) return

    const target = Number(match[0].replace(/,/g, ''))

    if (!Number.isFinite(target)) return

    let startTime = null
    let frame

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      )

      const eased = 1 - Math.pow(1 - progress, 3)

      setCount(target * eased)

      if (progress < 1) {
        frame = requestAnimationFrame(animate)
      }
    }

    setCount(0)
    frame = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  if (!match) return text

  const [integerPart, decimalPart] = match[0].split('.')

  const formatted = count.toLocaleString(undefined, {
    minimumFractionDigits: decimalPart?.length ?? 0,
    maximumFractionDigits: decimalPart?.length ?? 0,
  })

  return (
    <>
      {text.slice(0, match.index)}
      {formatted}
      {text.slice(match.index + match[0].length)}
    </>
  )
}