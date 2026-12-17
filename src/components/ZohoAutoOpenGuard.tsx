'use client'

import { useEffect } from 'react'

// Zoho SalesIQ has a timed trigger that opens the chat window by itself
// (~20s on the homepage). On a phone that window is full-screen and hides
// the whole page. On screens under 1024px, close the window whenever it
// opens without the visitor having just tapped a Zoho element (the chat
// bubble or a proactive message). Chats the visitor opens are left alone.
// Desktop keeps Zoho's behaviour (there it's a small popup).
// Better long-term: turn the trigger off for mobile in the SalesIQ admin.
export function ZohoAutoOpenGuard() {
  useEffect(() => {
    if (!window.matchMedia('(max-width: 1023px)').matches) return

    let lastUserTap = 0
    let wasOpen = false

    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (t?.closest?.('[id^="zsiq"], [class*="zsiq"], [class*="siq"]')) lastUserTap = Date.now()
    }

    const check = () => {
      const wrap = document.getElementById('zsiq_chat_wrap')
      const isOpen = !!wrap && wrap.classList.contains('chat-iframe-open')
      // Act only on the closed -> open transition, so later class changes
      // inside a chat the visitor opened never close it.
      if (isOpen && !wasOpen && Date.now() - lastUserTap > 4000) {
        try {
          ;(
            window as unknown as {
              $zoho?: { salesiq?: { floatwindow?: { visible?: (s: 'show' | 'hide') => void } } }
            }
          ).$zoho?.salesiq?.floatwindow?.visible?.('hide')
        } catch {
          // Zoho API not ready; nothing to do.
        }
      }
      wasOpen = isOpen
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    const observer = new MutationObserver(check)
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      observer.disconnect()
    }
  }, [])

  return null
}
