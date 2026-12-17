'use client'

import { useEffect } from 'react'

// Infinite CSS animations keep running when their section is scrolled out of
// view. Measured on a 4x-throttled phone (2026-12-17): with the homepage just
// sitting idle, the main thread was busy ~3.8s of every 6s, almost all of it
// looping animations far down the page (the testimonial auto-scroll track
// alone cost ~2.4s while off-screen). This pauses the looping animations
// inside every <section>/<footer> that is out of view and resumes them as it
// comes back. Nothing visible changes.
//
// Uses the Web Animations API (Animation.pause/play), not an attribute + CSS
// rule: an attribute on a section invalidated styles for its whole subtree
// (~2,100 elements) on every toggle. Kept cheap during page load: nothing
// starts until the browser is idle, one document.getAnimations() call per
// batch of visibility changes (not one per section), and on-screen sections
// cost nothing unless they were previously paused.
export function PauseOffscreenAnimations() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || typeof document.getAnimations !== 'function') return

    const paused = new Map<Element, Animation[]>()

    const onEntries = (entries: IntersectionObserverEntry[]) => {
      const leaving: Element[] = []
      for (const e of entries) {
        if (e.isIntersecting) {
          const list = paused.get(e.target)
          if (list) {
            for (const a of list) if (a.playState === 'paused') a.play()
            paused.delete(e.target)
          }
        } else if (!paused.has(e.target)) {
          leaving.push(e.target)
        }
      }
      if (leaving.length === 0) return

      // One pass over the page's animations for the whole batch.
      const looping = document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity)
      for (const section of leaving) {
        const inside = looping.filter((a) => {
          const target = (a.effect as KeyframeEffect | null)?.target
          return !!target && section.contains(target)
        })
        for (const a of inside) a.pause()
        paused.set(section, inside)
      }
    }

    const io = new IntersectionObserver(onEntries, { rootMargin: '200px 0px' })

    const observed = new WeakSet<Element>()
    const observeAll = () => {
      document.querySelectorAll('section, footer').forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el)
          io.observe(el)
        }
      })
    }

    let mo: MutationObserver | null = null
    const start = () => {
      observeAll()
      // Pick up sections added later (client-side navigation, lazy blocks).
      let queued = false
      mo = new MutationObserver(() => {
        if (queued) return
        queued = true
        requestAnimationFrame(() => {
          queued = false
          observeAll()
        })
      })
      mo.observe(document.body, { childList: true, subtree: true })
    }

    // Wait for idle so this never adds to load-time main-thread work.
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback
    const handle = ric ? ric(start, { timeout: 4000 }) : window.setTimeout(start, 2500)

    return () => {
      const cic = (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback
      if (ric && cic) cic(handle)
      else window.clearTimeout(handle)
      io.disconnect()
      mo?.disconnect()
    }
  }, [])

  return null
}
