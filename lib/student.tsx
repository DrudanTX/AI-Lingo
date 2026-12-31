"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { courseLessons as lessons } from "./course";
import { DEFAULT_DAILY_GOAL, isDailyGoal } from "./daily-goal";
import { initialOnboarding, migrateOnboarding, type OnboardingProgress } from "./onboarding";

export type StudentState = {
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  completedLessons: string[];
  currentLessonId: string | null;
  learnedVocabulary: string[];
  unlockedBadges: string[];
  completedChallenges: number;
  dailyGoalMinutes: number;
  lastActiveDate: string | null;
  activityDates: string[];
  finalChallengeCompleted: boolean;
  awardedRewards: string[];
  dailyLearningSeconds: number;
  totalLearningSeconds: number;
  learningActivityDate: string;
  learningHistory: Record<string, number>;
  onboarding: OnboardingProgress;
};
export const initialStudent: StudentState = {
  xp: 0,
  streak: 0,
  hearts: 5,
  maxHearts: 5,
  completedLessons: [],
  currentLessonId: null,
  learnedVocabulary: [],
  unlockedBadges: [],
  completedChallenges: 0,
  dailyGoalMinutes: DEFAULT_DAILY_GOAL,
  lastActiveDate: null,
  activityDates: [],
  finalChallengeCompleted: false,
  awardedRewards: [],
  dailyLearningSeconds: 0,
  totalLearningSeconds: 0,
  learningActivityDate: "",
  learningHistory: {},
  onboarding: initialOnboarding,
};
const STORAGE_KEY = "ai-lingo-state";
const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysBetween = (a: string, b: string) =>
  Math.round(
    (Date.parse(b + "T00:00:00") - Date.parse(a + "T00:00:00")) / 86400000,
  );
export const formatLearningTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
export const levelFor = (xp: number) => {
  const levels = [
    { level: 1, title: "AI Curious", min: 0, next: 500 },
    { level: 2, title: "AI Explorer", min: 500, next: 1000 },
    { level: 3, title: "AI Thinker", min: 1000, next: 2000 },
    { level: 4, title: "AI Practitioner", min: 2000, next: 3500 },
    { level: 5, title: "AI Fluent", min: 3500, next: null },
  ];
  return levels
    .slice()
    .reverse()
    .find((x) => xp >= x.min)!;
};
const badgesFor = (s: StudentState) => {
  const ids: string[] = [];
  if (lessons.slice(0, 4).every((l) => s.completedLessons.includes(l.id)))
    ids.push("beginner");
  if (s.learnedVocabulary.length >= 10) ids.push("lingo");
  if (s.completedLessons.includes("prompt-engineering")) ids.push("prompt");
  if (
    s.completedLessons.includes("fact-checking") &&
    s.completedLessons.includes("hallucinations")
  )
    ids.push("fact");
  if (
    lessons
      .filter((l) => l.unit === "Responsible AI")
      .every((l) => s.completedLessons.includes(l.id))
  )
    ids.push("guardian");
  if (s.finalChallengeCompleted) ids.push("fluent");
  return ids;
};
type API = {
  student: StudentState;
  hydrated: boolean;
  level: ReturnType<typeof levelFor>;
  isUnlocked: (id: string) => boolean;
  award: (key: string, xp: number, minutes?: number) => boolean;
  answer: (
    lessonId: string,
    stepId: string,
    correct: boolean,
    xp: number,
  ) => boolean;
  completeLesson: (id: string, perfect: boolean) => number;
  learnTerm: (id: string) => boolean;
  completeChallenge: (passed: boolean) => boolean;
  restoreHearts: () => void;
  reset: () => void;
  saveOnboarding: (progress: OnboardingProgress, dailyGoalMinutes?: number) => void;
  setDailyGoal: (minutes: number) => void;
};
const C = createContext<API | null>(null);
function parsed(value: string | null): StudentState {
  try {
    const raw = value ? JSON.parse(value) : {};
    return {
      ...initialStudent,
      ...raw,
      // The old 10-minute value was a fixed default before goals were editable.
      dailyGoalMinutes: (!raw.onboarding || raw.onboarding.version !== 3) && raw.dailyGoalMinutes === 10
        ? DEFAULT_DAILY_GOAL : isDailyGoal(raw.dailyGoalMinutes) ? raw.dailyGoalMinutes : DEFAULT_DAILY_GOAL,
      onboarding: raw.onboarding
        ? migrateOnboarding(raw.onboarding)
        : {...initialOnboarding, status: raw.xp > 0 || raw.completedLessons?.length || raw.learnedVocabulary?.length ? 'completed' : 'in-progress'},
      learningHistory:
        raw.learningHistory && typeof raw.learningHistory === "object"
          ? raw.learningHistory
          : {},
      completedLessons: Array.isArray(raw.completedLessons)
        ? raw.completedLessons
        : [],
      learnedVocabulary: Array.isArray(raw.learnedVocabulary)
        ? raw.learnedVocabulary
        : [],
      unlockedBadges: Array.isArray(raw.unlockedBadges)
        ? raw.unlockedBadges
        : [],
      awardedRewards: Array.isArray(raw.awardedRewards)
        ? raw.awardedRewards
        : [],
      activityDates: Array.isArray(raw.activityDates) ? raw.activityDates : [],
    };
  } catch {
    return initialStudent;
  }
}
function todayState(s: StudentState, date = dateKey()): StudentState {
  return s.learningActivityDate === date
    ? s
    : {
        ...s,
        learningActivityDate: date,
        dailyLearningSeconds: s.learningHistory[date] || 0,
      };
}

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState(initialStudent);
  const [hydrated, setHydrated] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const state = useRef(initialStudent);
  const pathname = usePathname();
  useEffect(() => {
    const s = todayState(parsed(localStorage.getItem(STORAGE_KEY)));
    state.current = s;
    setStudent(s);
    setHydrated(true);
  }, []);
  const update = (fn: (s: StudentState) => StudentState) => {
    const latest = parsed(localStorage.getItem(STORAGE_KEY));
    const next = fn(todayState(latest));
    state.current = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setStudent(next);
    return next;
  };
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next = todayState(parsed(e.newValue));
        state.current = next;
        setStudent(next);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    let stopped = false;
    let lastActivity = Date.now();
    let last = Date.now();
    let eligible =
      pathname.startsWith("/lesson/") ||
      pathname === "/lingo" ||
      pathname === "/challenge" ||
      pathname.startsWith("/simulations/");
    // A challenge gate is not an activity until the course is unlocked.
    if (
      pathname === "/challenge" &&
      state.current.completedLessons.length < lessons.length
    )
      eligible = false;
    const accrue = (from: number, to: number) => {
      if (to <= from) return;
      update((s) => {
        let next = {
          ...s,
          learningHistory: { ...s.learningHistory },
          awardedRewards: [...s.awardedRewards],
        };
        let cursor = from;
        while (cursor < to) {
          const day = new Date(cursor);
          const midnight = new Date(
            day.getFullYear(),
            day.getMonth(),
            day.getDate() + 1,
          ).getTime();
          const end = Math.min(to, midnight);
          const key = dateKey(day);
          const seconds = (end - cursor) / 1000;
          next.learningHistory[key] =
            (next.learningHistory[key] || 0) + seconds;
          next.totalLearningSeconds += seconds;
          if (
            next.learningHistory[key] >= next.dailyGoalMinutes * 60 &&
            !next.awardedRewards.includes("daily:" + key)
          ) {
            next.awardedRewards.push("daily:" + key);
            next.xp += 50;
            if (key === dateKey()) setCelebrate(true);
          }
          cursor = end;
        }
        return todayState({
          ...next,
          learningActivityDate: "",
          dailyLearningSeconds: 0,
        });
      });
    };
    let ownsLock = false;
    let release: (() => void) | undefined;
    const tick = () => {
      const now = Date.now();
      const end = Math.min(now, lastActivity + 90000);
      if (
        ownsLock &&
        eligible &&
        document.visibilityState === "visible" &&
        document.hasFocus()
      )
        accrue(last, end);
      last = now;
    };
    const activity = () => {
      tick();
      lastActivity = Date.now();
    };
    const pause = () => {
      tick();
      last = Date.now();
      if (document.visibilityState !== "visible" || !document.hasFocus()) {
        if (timer) {
          window.clearInterval(timer);
          timer = undefined;
        }
        release?.();
        release = undefined;
        ownsLock = false;
      }
    };
    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((name) =>
      window.addEventListener(name, activity, { passive: true }),
    );
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("blur", pause);
    window.addEventListener("focus", activity);
    window.addEventListener("pagehide", pause);
    // Web Locks guarantees one active writer across tabs. No lock means no counting, avoiding duplicate time.
    let timer: number | undefined;
    const run = async () => {
      if (
        !eligible ||
        !navigator.locks ||
        document.visibilityState !== "visible" ||
        !document.hasFocus()
      )
        return;
      await navigator.locks.request(
        "ai-lingo-learning-timer",
        { ifAvailable: true },
        async (lock) => {
          if (!lock || stopped) return;
          ownsLock = true;
          last = Date.now();
          await new Promise<void>((resolve) => {
            release = resolve;
            timer = window.setInterval(tick, 1000);
          });
          ownsLock = false;
        },
      );
    };
    const retry = window.setInterval(() => {
      if (!timer && !stopped) void run();
    }, 2000);
    void run();
    const rollover = window.setInterval(() => {
      if (state.current.learningActivityDate !== dateKey())
        update((s) => todayState(s));
    }, 1000);
    return () => {
      pause();
      stopped = true;
      if (timer) {
        window.clearInterval(timer);
        timer = undefined;
      }
      release?.();
      window.clearInterval(retry);
      window.clearInterval(rollover);
      events.forEach((name) => window.removeEventListener(name, activity));
      document.removeEventListener("visibilitychange", pause);
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", activity);
      window.removeEventListener("pagehide", pause);
    };
  }, [hydrated, pathname]);
  useEffect(() => {
    if (celebrate) {
      const t = window.setTimeout(() => setCelebrate(false), 6000);
      return () => window.clearTimeout(t);
    }
  }, [celebrate]);
  const api: API = useMemo(
    () => ({
      student,
      hydrated,
      saveOnboarding: (onboarding, minutes) => { update(s => ({...s, onboarding, dailyGoalMinutes: isDailyGoal(minutes) ? minutes : s.dailyGoalMinutes})); },
      setDailyGoal: (minutes) => { if(isDailyGoal(minutes)) update(s => ({...s, dailyGoalMinutes: minutes})); },
      level: levelFor(student.xp),
      isUnlocked: (id) => {
        const i = lessons.findIndex((l) => l.id === id);
        return (
          i === 0 ||
          (i > 0 && student.completedLessons.includes(lessons[i - 1].id))
        );
      },
      award: (key, xp) => {
        let granted = false;
        update((s) => {
          if (s.awardedRewards.includes(key)) return s;
          granted = true;
          return {
            ...s,
            xp: s.xp + xp,
            awardedRewards: [...s.awardedRewards, key],
          };
        });
        return granted;
      },
      answer: (lessonId, stepId, correct, xp) => {
        let granted = false;
        update((s) => {
          const key = `answer:${lessonId}:${stepId}`;
          if (!correct) return { ...s, hearts: Math.max(0, s.hearts - 1) };
          if (s.awardedRewards.includes(key)) return s;
          granted = true;
          return {
            ...s,
            xp: s.xp + xp,
            awardedRewards: [...s.awardedRewards, key],
          };
        });
        return granted;
      },
      completeLesson: (id, perfect) => {
        let gained = 0;
        update((s) => {
          if (s.completedLessons.includes(id)) return s;
          const today = dateKey();
          const streak =
            s.lastActiveDate === today
              ? s.streak
              : !s.lastActiveDate
                ? 1
                : daysBetween(s.lastActiveDate, today) === 1
                  ? s.streak + 1
                  : 1;
          gained = 50 + (perfect ? 25 : 0);
          const next = {
            ...s,
            completedLessons: [...s.completedLessons, id],
            currentLessonId: null,
            xp: s.xp + gained,
            streak,
            lastActiveDate: today,
            activityDates: s.activityDates.includes(today)
              ? s.activityDates
              : [...s.activityDates, today],
            awardedRewards: [
              ...s.awardedRewards,
              `complete:${id}`,
              ...(perfect ? [`perfect:${id}`] : []),
            ],
          };
          return { ...next, unlockedBadges: badgesFor(next) };
        });
        return gained;
      },
      learnTerm: (id) => {
        let granted = false;
        update((s) => {
          if (s.learnedVocabulary.includes(id)) return s;
          granted = true;
          const next = {
            ...s,
            learnedVocabulary: [...s.learnedVocabulary, id],
            xp: s.xp + 20,
            awardedRewards: [...s.awardedRewards, `vocab:${id}`],
          };
          return { ...next, unlockedBadges: badgesFor(next) };
        });
        return granted;
      },
      completeChallenge: (passed) => {
        let granted = false;
        update((s) => {
          if (s.finalChallengeCompleted) return s;
          granted = true;
          const next = {
            ...s,
            finalChallengeCompleted: passed,
            completedChallenges: s.completedChallenges + 1,
            xp: s.xp + (passed ? 100 : 0),
            awardedRewards: [...s.awardedRewards, "challenge:final"],
          };
          return { ...next, unlockedBadges: badgesFor(next) };
        });
        return granted;
      },
      restoreHearts: () => {
        update((s) => ({ ...s, hearts: s.maxHearts }));
      },
      reset: () => {
        update(() => ({ ...initialStudent, learningActivityDate: dateKey() }));
      },
    }),
    [student, hydrated],
  );
  return (
    <C.Provider value={api}>
      {children}
      {celebrate && (
        <div className="xp-float" role="status">
          Byte: Mission accomplished! You&apos;ve spent 10 minutes upgrading
          your AI knowledge. +50 XP
        </div>
      )}
    </C.Provider>
  );
}
export const useStudent = () => {
  const x = useContext(C);
  if (!x) throw Error("StudentProvider missing");
  return x;
};
export { badgesFor };
