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
// Uses the Web Animations API (Animation.pause/play) rather than toggling an
// attribute + CSS rule: an attribute on a section invalidated styles for its
// whole subtree (~2,100 elements, ~190ms on a throttled phone) on every
// toggle, i.e. while scrolling.
export function PauseOffscreenAnimations() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || typeof Element.prototype.getAnimations !== 'function') return

    const isLooping = (a: Animation) => {
      const timing = a.effect?.getComputedTiming()
      return timing?.iterations === Infinity
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const anims = e.target.getAnimations({ subtree: true }).filter(isLooping)
          for (const a of anims) {
            if (e.isIntersecting) {
              if (a.playState === 'paused') a.play()
            } else if (a.playState === 'running') {
              a.pause()
            }
          }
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
