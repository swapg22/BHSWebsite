'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, HandHeart, Menu, UserRound, X } from 'lucide-react'
import type { NavGroup } from './nav'

export function MainNav({ groups, signedIn }: { groups: NavGroup[]; signedIn: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // Close menus when the route changes (adjusting state during render, not in an effect)
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(null)
    setMobile(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setMobile(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobile])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href.split('#')[0]))

  return (
    <>
      <nav ref={navRef} aria-label="Main" className="hidden xl:block">
        <ul className="flex items-center gap-1">
          {groups.map((g) => (
            <li key={g.label} className="relative">
              {g.items ? (
                <>
                  <button
                    type="button"
                    aria-expanded={open === g.label}
                    aria-controls={`menu-${g.label}`}
                    onClick={() => setOpen(open === g.label ? null : g.label)}
                    className={`flex min-h-11 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 text-[0.95rem] font-medium transition-colors hover:bg-ivory-200 ${isActive(g.href) ? 'text-kumkum-800' : 'text-charcoal-800'}`}
                  >
                    {g.label}
                    <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open === g.label ? 'rotate-180' : ''}`} />
                  </button>
                  <div
                    id={`menu-${g.label}`}
                    hidden={open !== g.label}
                    className="absolute left-1/2 top-full z-50 mt-2 w-80 -translate-x-1/2 rounded-2xl border border-ivory-300 bg-white p-2 shadow-xl shadow-charcoal-900/10"
                  >
                    <ul>
                      {g.items.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} className="block rounded-xl px-4 py-3 hover:bg-ivory-100">
                            <span className="block font-semibold text-charcoal-900">{item.label}</span>
                            {item.description && <span className="block text-sm text-charcoal-500">{item.description}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <Link
                  href={g.href}
                  aria-current={isActive(g.href) ? 'page' : undefined}
                  className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-[0.95rem] font-medium transition-colors hover:bg-ivory-200 ${isActive(g.href) ? 'text-kumkum-800' : 'text-charcoal-800'}`}
                >
                  {g.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-1.5 xl:hidden">
        <Link href="/membership" className="hidden min-h-11 items-center rounded-full border border-gold-500/60 bg-ivory-50 px-3 text-sm font-semibold text-kumkum-800 hover:border-kumkum-700 sm:inline-flex">
          Join
        </Link>
        <Link href="/donate" className="inline-flex min-h-11 items-center rounded-full bg-kumkum-700 px-3.5 text-sm font-semibold text-white hover:bg-kumkum-800">
          Donate
        </Link>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMobile(true)}
          aria-expanded={mobile}
          aria-controls="mobile-menu"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ivory-400 text-charcoal-800 hover:bg-ivory-200"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">Open menu</span>
        </button>
      </div>

      {/* Rendered into <body>: the header's backdrop blur would otherwise clip a fixed panel to the header's height */}
      {mobile &&
        createPortal(
          <MobileMenu
            groups={groups}
            signedIn={signedIn}
            isActive={isActive}
            onClose={() => {
              setMobile(false)
              triggerRef.current?.focus()
            }}
          />,
          document.body,
        )}
    </>
  )
}

/** Full-screen phone and tablet menu: each section folds open, focus stays inside until it closes. */
function MobileMenu({
  groups,
  signedIn,
  isActive,
  onClose,
}: {
  groups: NavGroup[]
  signedIn: boolean
  isActive: (href: string) => boolean
  onClose: () => void
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState<string | null>(() => groups.find((g) => g.items && isActive(g.href))?.label ?? null)

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    panel.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    panel.addEventListener('keydown', onKey)
    return () => panel.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[100] flex flex-col bg-ivory-50 text-charcoal-900 xl:hidden"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-ivory-300 bg-kumkum-900 px-4 text-ivory-50">
        <span className="font-serif text-xl font-semibold">Menu</span>
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ivory-50/40 hover:bg-white/10"
        >
          <X aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">Close menu</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-4">
        <div className="grid grid-cols-3 gap-2">
          <Link href="/donate" onClick={onClose} className="flex min-h-12 items-center justify-center rounded-full bg-kumkum-700 px-2 text-sm font-semibold text-white">
            Donate
          </Link>
          <Link href="/membership" onClick={onClose} className="flex min-h-12 items-center justify-center rounded-full border border-gold-500/60 bg-white px-2 text-sm font-semibold text-kumkum-800">
            Join
          </Link>
          <Link href="/volunteer" onClick={onClose} className="flex min-h-12 items-center justify-center gap-1 rounded-full border border-gold-500/60 bg-white px-2 text-sm font-semibold text-kumkum-800">
            <HandHeart aria-hidden="true" className="h-4 w-4" />
            Volunteer
          </Link>
        </div>

        <ul className="mt-5 divide-y divide-ivory-300 rounded-2xl border border-ivory-300 bg-white">
          {groups.map((g) =>
            g.items ? (
              <li key={g.label}>
                <button
                  type="button"
                  aria-expanded={expanded === g.label}
                  aria-controls={`mobile-${g.label}`}
                  onClick={() => setExpanded(expanded === g.label ? null : g.label)}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between px-4 text-left font-serif text-xl"
                >
                  {g.label}
                  <ChevronDown aria-hidden="true" className={`h-5 w-5 text-kumkum-700 transition-transform ${expanded === g.label ? 'rotate-180' : ''}`} />
                </button>
                <ul id={`mobile-${g.label}`} hidden={expanded !== g.label} className="border-t border-ivory-200 bg-ivory-50 px-2 py-2">
                  {g.items.map((i) => (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        onClick={onClose}
                        aria-current={isActive(i.href) ? 'page' : undefined}
                        className="block rounded-xl px-3 py-2.5 hover:bg-ivory-200"
                      >
                        <span className="block font-semibold">{i.label}</span>
                        {i.description && <span className="block text-sm text-charcoal-500">{i.description}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={g.label}>
                <Link
                  href={g.href}
                  onClick={onClose}
                  aria-current={isActive(g.href) ? 'page' : undefined}
                  className="flex min-h-14 items-center px-4 font-serif text-xl"
                >
                  {g.label}
                </Link>
              </li>
            ),
          )}
        </ul>

        <Link href="/account" onClick={onClose} className="mt-5 flex min-h-12 items-center gap-2 px-1 font-semibold text-kumkum-800">
          <UserRound aria-hidden="true" className="h-5 w-5" />
          {signedIn ? 'My account' : 'Member sign in'}
        </Link>
      </div>
    </div>
  )
}
