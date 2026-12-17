'use client'

import { useEffect } from 'react'

// Microsoft Clarity used next/script lazyOnload, which fires on
// requestIdleCallback. Under mobile CPU throttling that still landed inside
// the load window: measured on /service/it-amc-dubai-uae (4x CPU, slow 4G),
// blocking Clarity cut main-thread blocking from ~1.35s to ~0.39s and LCP
// from ~2.7s to ~1.95s. Same approach as DeferredGTM: load on the first real
// interaction, or after FALLBACK_MS for visitors who read without
// interacting (their recording starts later rather than not at all).
const EVENTS = ['scroll', 'click', 'touchstart', 'keydown', 'mousemove'] as const
const FALLBACK_MS = 8000

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

export function DeferredClarity({ projectId }: { projectId: string }) {
  useEffect(() => {
    // Queue stub, so any clarity(...) call before the script arrives is kept.
    const w = window as unknown as { clarity?: ClarityFn }
    if (!w.clarity) {
      const stub: ClarityFn = (...args: unknown[]) => {
        ;(stub.q = stub.q || []).push(args)
      }
      w.clarity = stub
    }

    let loaded = false
    const load = () => {
      if (loaded) return
      loaded = true
      EVENTS.forEach((event) => window.removeEventListener(event, load))
      clearTimeout(timer)

      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.clarity.ms/tag/${projectId}`
      document.head.appendChild(script)
    }

    const timer = setTimeout(load, FALLBACK_MS)
    EVENTS.forEach((event) => window.addEventListener(event, load, { once: true, passive: true }))

    return () => {
      EVENTS.forEach((event) => window.removeEventListener(event, load))
      clearTimeout(timer)
    }
  }, [projectId])

  return null
}
