"use client";
import {
  BrainCircuit,
  BookOpen,
  Home,
  FlaskConical,
  LibraryBig,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StudentProvider } from "../lib/student";
import { SiteTour } from "./site-tour";
const links = [
  ["/", "Learn", Home],
  ["/lab", "Practice Lab", FlaskConical],
  ["/lingo", "Glossary", BookOpen],
  ["/sources", "Research & Sources", LibraryBig],
  ["/shop", "Shop", ShoppingBag],
] as const;
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <StudentProvider>
      {path === "/onboarding" ? children :
      <div className="app">
        <aside className="side">
          <Link className="brand" href="/">
            <span className="brandmark">
              <BrainCircuit size={19} />
            </span>
            <span>AI Lingo</span>
          </Link>
          <nav className="nav" aria-label="Main Navigation">
            {links.map(([href, label, Icon]) => (
              <Link
                key={href}
                href={href}
                className={path === href || (href === "/" && (path.startsWith("/lesson/") || path.startsWith("/modules/") || path === "/challenge")) || (href === "/sources" && path.startsWith("/research")) ? "active" : ""}
                onClick={(event) => {
                  if (href === "/" && path === "/") {
                    event.preventDefault();
                    document.querySelector("[data-roadmap-current='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }
                }}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        <div className="app-bottom">
          <Link href="/profile" className={'profile-corner'+(path==='/profile'?' active':'')} aria-current={path==='/profile'?'page':undefined}>
            <span><UserRound size={19} aria-hidden="true"/></span> Profile
          </Link>
        </div>
        </aside>
        <main className="main">{children}</main>
        <SiteTour />
        <nav className="mobile-nav" aria-label="Main Navigation">
          <Link href="/profile" className={path==='/profile'?'active':''} aria-current={path==='/profile'?'page':undefined}>
            <UserRound/><span>Profile</span>
          </Link>
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={path === href || (href === "/" && (path.startsWith("/lesson/") || path.startsWith("/modules/") || path === "/challenge")) || (href === "/sources" && path.startsWith("/research")) ? "active" : ""}
              onClick={(event) => {
                if (href === "/" && path === "/") {
                  event.preventDefault();
                  document.querySelector("[data-roadmap-current='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              }}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      }
    </StudentProvider>
  );
}
