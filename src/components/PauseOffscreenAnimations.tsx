'use client'

import { useEffect } from 'react'

// Infinite CSS animations keep running when their section is scrolled out of
// view. Measured on a 4x-throttled phone (2026-12-17): with the homepage just
// sitting idle, the main thread was busy ~3.8s of every 6s, almost all of it
// looping animations far down the page (the testimonial auto-scroll track
// alone cost ~2.4s while off-screen). This marks every <section> that is
// out of view with data-offscreen; globals.css pauses animations inside it.
// Nothing visible changes: an animation only pauses while you can't see it.
export function PauseOffscreenAnimations() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute('data-offscreen')
          else e.target.setAttribute('data-offscreen', '')
        }
      },
      // Resume a little before a section scrolls into view.
      { rootMargin: '200px 0px' },
    )

    const observed = new WeakSet<Element>()
    const observeAll = () => {
      document.querySelectorAll('section, footer').forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el)
          io.observe(el)
        }
      })
    }
    observeAll()

    // Pick up sections added later (client-side navigation, lazy blocks).
    let queued = false
    const mo = new MutationObserver(() => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        observeAll()
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return null
}
