import type { Metadata } from "next";
import Link from "next/link";
import SiteNavigation from "@/components/SiteNavigation";
import "./styles.css";
import "./motion.css";
import "./responsive.css";
import "./accessibility.css";
import "./lesson.css";
import "./lesson-details.css";
export const metadata:Metadata={title:"Polarized Secrets — Explore BB84",description:"An interactive, visual guide to quantum key distribution and the BB84 protocol."};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><header className="site-header"><Link href="/" className="brand"><span className="brand-mark">◈</span><span>POLARIZED<br/>SECRETS</span></Link><SiteNavigation/><Link href="/lab" className="header-cta">Open the lab <span>↗</span></Link></header>{children}<footer className="site-footer"><span>AN INTERACTIVE FIELD GUIDE TO BB84</span><span>Educational simulation · No real encryption</span><span>Made by Oluchi Nnadi</span></footer></body></html> }
