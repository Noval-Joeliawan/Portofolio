import { useLayoutEffect, useRef, useState } from 'react'

// Mengukur posisi menu `id` di dalam list, untuk menggeser indikator.
export default function useIndicator(id) {
  const list = useRef(null)
  const [box, setBox] = useState({ x: 0, width: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const el = list.current.querySelector(`[data-id="${id}"]`)
      if (el) setBox({ x: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list.current)
    list.current.querySelectorAll('[data-id]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [id])
  return [list, box]
}
