"use client";

import Link from "next/link";
import { useState } from "react";
import MotionToggle from "@/components/MotionToggle";

const links = [{ href: "/", label: "Lessons" }, { href: "/lab", label: "Simulator Lab" }, { href: "/references", label: "References" }, { href: "/about", label: "About" }];

export default function SiteNavigation() {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
      <span aria-hidden="true">{open ? "×" : "☰"}</span><span>{open ? "Close" : "Menu"}</span>
    </button>
    <nav id="site-nav" className={"site-nav" + (open ? " open" : "")} aria-label="Main navigation">
      {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
      <MotionToggle />
    </nav>
  </>;
}
