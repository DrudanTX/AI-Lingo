"use client";
import {
  BrainCircuit,
  BookOpen,
  Home,
  FlaskConical,
  LibraryBig,
  ScrollText,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StudentProvider, useStudent } from "../lib/student";
const links = [
  ["/", "Learn", Home],
  ["/lab", "Practice Lab", FlaskConical],
  ["/lingo", "Glossary", BookOpen],
  ["/research", "Research", LibraryBig],
  ["/sources", "References", ScrollText],
  ["/profile", "Profile", Trophy],
] as const;
function DailyGoal() {
  const {student} = useStudent();
  return <div className="mini">
    <span className="mini-dot" />
    Daily Goal <b>{student.dailyGoalMinutes} Minutes</b>
  </div>;
}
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
          <div className="nav-label">Learning</div>
          <nav className="nav">
            {links.map(([href, label, Icon]) => (
              <Link
                key={href}
                href={href}
                className={path === href || (href === "/" && (path.startsWith("/lesson/") || path.startsWith("/modules/") || path === "/challenge")) ? "active" : ""}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <DailyGoal />
        </aside>
        <main className="main">{children}</main>
        <nav className="mobile-nav">
          {links.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={path === href || (href === "/" && (path.startsWith("/lesson/") || path.startsWith("/modules/") || path === "/challenge")) ? "active" : ""}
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
