"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight, Award, Book, BookOpen, FlaskConical, Heart, LibraryBig,
  PartyPopper, ShoppingBag, Sparkles, UserRound, X, Zap,
} from "lucide-react";
import "./site-tour.css";

type Phase =
  | "welcome" | "learn-tab" | "practice-tab" | "glossary-tab" | "shop-tab"
  | "profile-tab" | "sources-tab" | "return-learn" | "choose-lesson"
  | "open-lesson" | "lesson-orientation" | "reading" | "answer" | "feedback" | "application"
  | "complete" | "page-walkthrough" | "walkthrough-complete";

type PageStep = { title: string; text: string; target: string };
const pageSteps: Record<string, PageStep[]> = {
  "/": [
    { title: "Your daily status", text: "Hearts show how many attempts you have for lesson checks. Your streak counts consecutive learning days. XP Shop opens the rewards store.", target: ".learn-game-status" },
    { title: "The learning path", text: "Lessons are grouped into units and unlock in order. The line shows your route; completed and locked nodes have different states.", target: ".roadmap-units" },
    { title: "Unit guides", text: "Each unit header explains its theme. Open a Unit Guide any time for an overview before or after its lessons.", target: ".roadmap-unit-header" },
    { title: "Your progress panel", text: "The side panel summarizes course progress, the next lesson, and today’s learning goal. You can change the goal from here or in Profile.", target: ".roadmap-sidebar" },
    { title: "Final challenge", text: "The final challenge unlocks after you complete the course lessons. For now, select the current lesson node to open its details.", target: ".roadmap-finish" },
  ],
  "/lab": [
    { title: "Build a prompt", text: "Start with the task, add context, then specify the output format. The draft preview updates as you fill those fields.", target: "#prompt-builder" },
    { title: "Review your prompt", text: "Write the complete prompt in your own words, then request advisory feedback. Check the suggestions yourself and follow your teacher’s directions.", target: ".lab-full-prompt" },
    { title: "Practice a conversation", text: "Choose a study, research, or writing mode. You can start with a suggested prompt, edit it, and follow up to improve the response.", target: ".lab-station-practical" },
    { title: "Audit an AI response", text: "Paste a short response to identify claims and possible warning signs. Gemini can miss errors, so verify claims in original sources.", target: ".lab-station-responsible" },
    { title: "External tools", text: "The directory gives examples and privacy notes for outside AI tools. Review school rules before using any of them.", target: ".lab-directory" },
  ],
  "/lingo": [
    { title: "Two ways to study", text: "Take a randomized quiz to practice terms, or open Your Collection to review definitions and examples.", target: ".glossary-choice-grid" },
    { title: "Vocabulary progress", text: "This panel shows how many terms you have unlocked and points toward a related lesson.", target: ".glossary-progress-panel" },
    { title: "Recently unlocked", text: "Terms you learn in quizzes appear here for a quick review. The collection keeps the full set.", target: ".glossary-recent-panel" },
    { title: "How terms unlock", text: "A correct quiz answer unlocks that term. Use the quiz to practice, then browse the collection when you want to look something up.", target: ".glossary-how-panel" },
  ],
  "/shop": [
    { title: "Your XP balance", text: "Current XP is spendable. Lesson rewards also count toward your lifetime XP and level progress.", target: ".shop-balance" },
    { title: "Hearts and streaks", text: "These show your current hearts and learning streak. The active effects area shows boosts or shields you already own and have activated.", target: ".shop-active-effects" },
    { title: "Browse items", text: "Items are grouped by what they help with. Each card explains the effect, price, and inventory count. Buying adds an item to inventory; Use Item activates it.", target: ".shop-section" },
  ],
  "/profile": [
    { title: "Level and XP", text: "Your level is based on total XP. Current XP is the amount available to spend; total XP tracks all earned rewards.", target: ".profile-level-card" },
    { title: "Learning progress", text: "See completed lessons, vocabulary, challenges, module progress, hearts, streak, and today’s learning time in one place.", target: ".profile-progress-card" },
    { title: "Achievements", text: "Badges show what you have earned and what is in progress. Each card explains the requirement.", target: ".profile-badge-grid" },
    { title: "Settings", text: "Adjust your daily goal or revisit onboarding here. Reset Progress clears this browser’s learning data and asks for confirmation.", target: ".profile-settings-grid" },
  ],
  "/sources": [
    { title: "Competition documents", text: "This area collects project and competition documents, with links when a document is available.", target: ".documentation-panel" },
    { title: "Search references", text: "Search lesson sources by title, organization, or lesson, then narrow the results with the unit filters.", target: ".source-search" },
    { title: "Filter and open sources", text: "Each result explains what it supports. Visit the original source to check the material directly.", target: ".source-filters" },
    { title: "Site credits", text: "Credits list the technologies and design references used to build this site.", target: "#site-credits" },
  ],
};
const afterPage: Record<string, Phase> = {
  "/": "practice-tab", "/lab": "glossary-tab", "/lingo": "shop-tab",
  "/shop": "profile-tab", "/profile": "sources-tab", "/sources": "return-learn",
};

const steps: Record<Phase, { title: string; text: string; icon: typeof BookOpen; target?: string }> = {
  welcome: { title: "Welcome to AI Lingo", text: "Let’s explore the learning tools, then finish a real first lesson together. You’ll drive each step; I’ll point out what to try.", icon: PartyPopper },
  "learn-tab": { title: "Find your learning path", text: "Choose Learn in the sidebar. This roadmap tracks your lessons and unlocks them in order.", icon: BookOpen, target: '.nav a[href="/"], .mobile-nav a[href="/"]' },
  "practice-tab": { title: "Explore Practice Lab", text: "Open Practice Lab. It has tools for building prompts, planning study, and checking evidence.", icon: FlaskConical, target: '.nav a[href="/lab"], .mobile-nav a[href="/lab"]' },
  "glossary-tab": { title: "Look up a term", text: "Open Glossary to review AI vocabulary and quiz yourself on terms.", icon: Book, target: '.nav a[href="/lingo"], .mobile-nav a[href="/lingo"]' },
  "shop-tab": { title: "See your rewards", text: "Visit Shop to see what XP can buy. You can browse without spending anything.", icon: ShoppingBag, target: '.nav a[href="/shop"], .mobile-nav a[href="/shop"]' },
  "profile-tab": { title: "Check your progress", text: "Open Profile to see your level, progress, hearts, streak, and achievements.", icon: UserRound, target: '.profile-corner, .mobile-nav a[href="/profile"]' },
  "sources-tab": { title: "Find the sources", text: "Open Research & Sources to find references behind lessons and site credits.", icon: LibraryBig, target: '.nav a[href="/sources"], .mobile-nav a[href="/sources"]' },
  "return-learn": { title: "Back to your roadmap", text: "Choose Learn to return to the roadmap. Then select the highlighted current lesson.", icon: BookOpen, target: '.nav a[href="/"], .mobile-nav a[href="/"]' },
  "choose-lesson": { title: "Choose your first lesson", text: "Select the current lesson on the roadmap. Its lesson card will open.", icon: BookOpen, target: ".roadmap-node-hit[aria-current='step']" },
  "open-lesson": { title: "Open the lesson", text: "Review the lesson card, then choose Start Lesson when you’re ready.", icon: ArrowRight, target: ".roadmap-action" },
  "lesson-orientation": { title: "Track your lesson", text: "The bar shows how far you are through this lesson. Hearts at the top are attempts for knowledge checks; a wrong answer usually costs one heart, and a Heart Shield can protect one mistake. Select Start Lesson when you’re ready.", icon: Heart, target: ".lesson-top" },
  reading: { title: "Read and continue", text: "Read this short section, including its example and key idea. Then choose Continue. We’ll stay with you through every section.", icon: BookOpen, target: ".lesson-card .btn" },
  answer: { title: "Your turn to answer", text: "Read the question, then choose the answer you think is best. The lesson will show why it’s right or what to reconsider.", icon: Heart, target: ".lesson-card h1" },
  feedback: { title: "Use the feedback", text: "Take a moment to read the explanation. Choose Continue when you’re ready for the next check or activity.", icon: ArrowRight, target: ".lesson-card .btn" },
  application: { title: "Apply the idea", text: "Write a response in your own words, then choose Evaluate Answer. Review the feedback and continue to finish the lesson.", icon: Zap, target: "#application-response" },
  complete: { title: "You finished your first lesson", text: "Review your results and choose Continue Learning to save the completion and return to your roadmap.", icon: PartyPopper, target: ".celebrate .btn:last-child" },
  "page-walkthrough": { title: "Explore this page", text: "Follow the highlights to learn what each area does. Use Next to continue through the page.", icon: BookOpen },
  "walkthrough-complete": { title: "Walkthrough complete", text: "You’re ready to explore AI Lingo on your own.", icon: Award },
};

const orderedTabs: Phase[] = ["learn-tab", "practice-tab", "glossary-tab", "shop-tab", "profile-tab", "sources-tab"];
const hrefFor: Record<string, string> = {
  "learn-tab": "/", "practice-tab": "/lab", "glossary-tab": "/lingo",
  "shop-tab": "/shop", "profile-tab": "/profile", "sources-tab": "/sources",
  "return-learn": "/",
};
const TOUR_KEY = "ai-lingo-tour";
const STEP_KEY = "ai-lingo-tour-step";
const validPhases = new Set<Phase>(Object.keys(steps) as Phase[]);

export function SiteTour() {
  const path = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    if (sessionStorage.getItem(TOUR_KEY) !== "active") return;
    const saved = sessionStorage.getItem(STEP_KEY);
    const initial: Phase = saved && validPhases.has(saved as Phase) ? saved as Phase : "welcome";
    setPhase(initial);
    setPageIndex(Number(sessionStorage.getItem("ai-lingo-tour-page-index")) || 0);
    sessionStorage.setItem(STEP_KEY, initial);
  }, []);

  const advance = useCallback((next: Phase) => {
    setPhase(next);
    sessionStorage.setItem(STEP_KEY, next);
  }, []);
  const dismissTour = useCallback(() => {
    sessionStorage.removeItem(TOUR_KEY);
    sessionStorage.removeItem(STEP_KEY);
    sessionStorage.removeItem("ai-lingo-tour-page-index");
    setPhase(null);
  }, []);

  useEffect(() => {
    if (phase !== "walkthrough-complete") return;
    document.querySelector<HTMLButtonElement>(".tour-finish-action")?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") dismissTour(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dismissTour, phase]);

  const currentPageSteps = pageSteps[path] || [];
  const currentPageStep = phase === "page-walkthrough" ? currentPageSteps[pageIndex] : undefined;
  const target = useMemo(() => currentPageStep?.target || (phase ? steps[phase].target : undefined), [currentPageStep, phase]);
  useEffect(() => {
    if (!phase || !target) return;
    let frame = 0;
    const reveal = () => {
      const node = document.querySelector<HTMLElement>(target);
      if (!node) return false;
      node.classList.add("tour-highlight");
      node.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      return true;
    };
    frame = window.requestAnimationFrame(() => { if (!reveal()) window.setTimeout(reveal, 250); });
    return () => {
      window.cancelAnimationFrame(frame);
      document.querySelectorAll(".tour-highlight").forEach((node) => node.classList.remove("tour-highlight"));
    };
  }, [phase, path, target]);

  useEffect(() => {
    if (!phase) return;
    const click = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const matches = (selector: string) => Boolean(target.closest(selector));
      if (phase === "welcome") {
        if (matches(".site-tour-action")) { advance("learn-tab"); router.push("/"); }
        return;
      }
      if (orderedTabs.includes(phase)) {
        const href = hrefFor[phase];
        const profileLink = phase === "profile-tab" ? ", .profile-corner[href=\"/profile\"]" : "";
        if (matches(`.nav a[href="${href}"], .mobile-nav a[href="${href}"]${profileLink}`)) {
          setPageIndex(0);
          sessionStorage.setItem("ai-lingo-tour-page-index", "0");
          advance("page-walkthrough");
        }
        return;
      }
      if (phase === "page-walkthrough") return;
      if (phase === "return-learn") {
        if (matches('.nav a[href="/"], .mobile-nav a[href="/"]')) advance("choose-lesson");
        return;
      }
      if (phase === "choose-lesson") {
        if (matches(".roadmap-node-hit[aria-current='step']")) advance("open-lesson");
        return;
      }
      if (phase === "open-lesson") {
        if (matches(".roadmap-action")) advance("lesson-orientation");
        return;
      }
      if (phase === "lesson-orientation") {
        if (matches(".lesson-orientation-action")) advance("reading");
        return;
      }
      if (phase === "reading" && matches(".lesson-card .btn")) {
        const label = [...document.querySelectorAll(".lesson-card .step-label")]
          .map((node) => node.textContent || "")
          .find((text) => /read\s*[·:]?\s*\d+\s*of\s*\d+/i.test(text)) || "";
        const read = label.match(/read\s*[·:]?\s*(\d+)\s*of\s*(\d+)/i);
        advance(read && Number(read[1]) < Number(read[2]) ? "reading" : read ? "answer" : "application");
        return;
      }
      if (phase === "answer" && matches(".lesson-card .choice")) { advance("feedback"); return; }
      if (phase === "feedback" && matches(".lesson-card .btn")) {
        const label = document.querySelector(".lesson-card .step-label")?.textContent || "";
        const check = label.match(/check\s*(\d+)\s*of\s*(\d+)/i);
        advance(check && Number(check[1]) < Number(check[2]) ? "answer" : "application");
        return;
      }
      if (phase === "application" && matches(".evaluation-actions button")) {
        window.setTimeout(() => {
          if (document.querySelector(".celebrate .step-label")?.textContent?.includes("Lesson Complete")) advance("complete");
        }, 160);
        return;
      }
      if (phase === "complete" && matches(".celebrate .btn:last-child")) {
        advance("walkthrough-complete");
      }
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [advance, phase, router]);

  if (!phase) return null;
  if (phase === "walkthrough-complete") return (
    <div className="tour-finish-backdrop">
      <section className="tour-finish-dialog" role="dialog" aria-modal="true" aria-labelledby="tour-finish-title" aria-describedby="tour-finish-copy">
        <button className="tour-finish-close" type="button" aria-label="Close congratulations" onClick={dismissTour}><X size={19} /></button>
        <div className="tour-finish-medallion"><span>✦</span><Award size={36} aria-hidden="true"/><span>✧</span></div>
        <div className="tour-finish-kicker"><Sparkles size={15} aria-hidden="true"/> Walkthrough Complete</div>
        <h2 id="tour-finish-title">Congratulations!</h2>
        <p id="tour-finish-copy">You finished your first lesson and explored the main parts of AI Lingo. You’re ready to start exploring on your own.</p>
        <button className="btn tour-finish-action" type="button" onClick={dismissTour}>Start Exploring <ArrowRight size={17}/></button>
      </section>
    </div>
  );
  if (phase === "welcome" && path !== "/tour") return null;
  if (phase === "page-walkthrough" && !currentPageStep) return null;
  if (["choose-lesson", "open-lesson"].includes(phase) && path !== "/") return null;
  if (["lesson-orientation", "reading", "answer", "feedback", "application", "complete"].includes(phase) && !path.startsWith("/lesson/")) return null;

  const current = currentPageStep || steps[phase];
  const Icon = "icon" in current ? current.icon : BookOpen;
  const label = ["lesson-orientation", "reading", "answer", "feedback", "application", "complete"].includes(phase)
    ? "First lesson"
    : phase === "page-walkthrough" ? `${pageIndex + 1} of ${currentPageSteps.length} · Page guide`
      : phase === "welcome" ? "Getting started" : "Explore the site";
  const movePageStep = (delta: number) => {
    const next = pageIndex + delta;
    if (next < 0) return;
    if (next >= currentPageSteps.length) {
      sessionStorage.removeItem("ai-lingo-tour-page-index");
      advance(afterPage[path] || "choose-lesson");
      return;
    }
    setPageIndex(next);
    sessionStorage.setItem("ai-lingo-tour-page-index", String(next));
  };
  return (
    <aside className="site-tour-card" aria-live="polite" aria-atomic="true">
      <div className="site-tour-top">
        <span className="site-tour-icon"><Icon size={20} aria-hidden="true" /></span>
        <small>Guided Tour · {label}</small>
        <button aria-label="End tour" onClick={() => { sessionStorage.removeItem(TOUR_KEY); sessionStorage.removeItem(STEP_KEY); setPhase(null); }}>×</button>
      </div>
      <h2>{current.title}</h2>
      <p>{current.text}</p>
      {phase === "welcome" && <button className="btn site-tour-action">Begin Tour <ArrowRight size={15} /></button>}
      {phase === "lesson-orientation" && <button className="btn site-tour-action lesson-orientation-action">Start Lesson <ArrowRight size={15} /></button>}
      {phase === "page-walkthrough" && <div className="site-tour-controls">
        <button className="btn secondary" disabled={pageIndex === 0} onClick={() => movePageStep(-1)}>Back</button>
        <button className="btn" onClick={() => movePageStep(1)}>{pageIndex + 1 === currentPageSteps.length ? "Continue Tour" : "Next"} <ArrowRight size={15} /></button>
      </div>}
    </aside>
  );
}
