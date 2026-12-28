"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { CloseIcon, MenuIcon } from "../Icons"
import Wordmark from "../Wordmark"
import { NavMalProfileSection } from "./NavMalProfileSection"

const LINKS = [
  { href: "/borda", label: "Classic Borda" },
  { href: "/malborda", label: "MAL Borda" },
]

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav className="navbar" aria-label="Main">
      <Wordmark />
      <button
        type="button"
        className="navbar-toggle"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="navbar-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
      </button>
      <div id="navbar-menu" className="navbar-menu" data-open={open}>
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="navbar-link"
            aria-current={pathname?.startsWith(href) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <NavMalProfileSection />
      </div>
    </nav>
  )
}
