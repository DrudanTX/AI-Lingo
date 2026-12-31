"use client";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { courseLessons as lessons } from "./course";
import { earnedBadgeIds, type AchievementEvent } from "./badges";
import { research } from "./data";
import { goalStreak, qualifiesForGoal } from "./goal-streak";
import { AchievementToast } from "../components/achievement-toast";
import { DEFAULT_DAILY_GOAL, isDailyGoal } from "./daily-goal";
import { initialOnboarding, migrateOnboarding, type OnboardingProgress } from "./onboarding";
import { CircleCheck, Clock3 } from "lucide-react";

export type StudentState = {
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  completedLessons: string[];
  currentLessonId: string | null;
  learnedVocabulary: string[];
  vocabularyUnlockTimes: Record<string, number>;
  unlockedBadges: string[];
  completedChallenges: number;
  dailyGoalMinutes: number;
  lastActiveDate: string | null;
  activityDates: string[];
  goalMetDates: string[];
  achievementEvents: AchievementEvent[];
  readResearchBriefs: string[];
  finalChallengeCompleted: boolean;
  awardedRewards: string[];
  dailyLearningSeconds: number;
  totalLearningSeconds: number;
  learningActivityDate: string;
  learningHistory: Record<string, number>;
  lessonLearningSeconds: Record<string, number>;
  quizLearningSeconds: number;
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
  vocabularyUnlockTimes: {},
  unlockedBadges: [],
  completedChallenges: 0,
  dailyGoalMinutes: DEFAULT_DAILY_GOAL,
  lastActiveDate: null,
  activityDates: [],
  goalMetDates: [],
  achievementEvents: [],
  readResearchBriefs: [],
  finalChallengeCompleted: false,
  awardedRewards: [],
  dailyLearningSeconds: 0,
  totalLearningSeconds: 0,
  learningActivityDate: "",
  learningHistory: {},
  lessonLearningSeconds: {},
  quizLearningSeconds: 0,
  onboarding: initialOnboarding,
};
const STORAGE_KEY = "ai-lingo-state";
const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const formatLearningTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function LearningTimeSummary({
  sessionKey,
  totalLabel,
  sessionLabel,
  totalSeconds,
  todaySeconds,
  goalMinutes,
}: {
  sessionKey: string;
  totalLabel: string;
  sessionLabel: string;
  totalSeconds: number;
  todaySeconds: number;
  goalMinutes: number;
}) {
  const [sessionSeconds, setSessionSeconds] = useState(0);
  useEffect(() => {
    let lastTick = Date.now();
    const countSessionTime = () => {
      const now = Date.now();
      if (
        document.visibilityState === "visible" &&
        document.hasFocus()
      ) {
        setSessionSeconds((seconds) => seconds + (now - lastTick) / 1000);
      }
      lastTick = now;
    };
    const timer = window.setInterval(countSessionTime, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [sessionKey]);

  const goalSeconds = goalMinutes * 60;
  const goalProgress = Math.min(100, (todaySeconds / goalSeconds) * 100);
  const goalReached = todaySeconds >= goalSeconds;
  return (
    <aside className="lesson-time-summary" aria-label="Learning time">
      <div className="lesson-time-heading">
        <Clock3 size={17} aria-hidden="true" />
        <span>Learning Time</span>
      </div>
      <div className="lesson-time-daily">
        <div className="lesson-time-daily-label">
          <span>Today</span>
          <strong>{formatLearningTime(todaySeconds)} / {formatLearningTime(goalSeconds)}</strong>
        </div>
        <div className="lesson-time-track" role="progressbar" aria-label="Daily goal progress" aria-valuemin={0} aria-valuemax={goalSeconds} aria-valuenow={Math.min(todaySeconds, goalSeconds)}>
          <span className={goalReached ? "reached" : ""} style={{ width: `${goalProgress}%` }} />
        </div>
      </div>
      <div className="lesson-time-splits">
        <div><span>{totalLabel}</span><strong>{formatLearningTime(totalSeconds)}</strong></div>
        <div><span>{sessionLabel}</span><strong>{formatLearningTime(sessionSeconds)}</strong></div>
      </div>
      <div className={`lesson-goal-state${goalReached ? " reached" : ""}`}>
        {goalReached ? <><CircleCheck size={15} aria-hidden="true" /> Daily Goal Reached</> : <>{formatLearningTime(Math.max(0, goalSeconds - todaySeconds))} to Daily Goal</>}
      </div>
    </aside>
  );
}

export const levelMilestones = [
  { level: 1, title: "AI Curious", min: 0, next: 500 },
  { level: 2, title: "AI Explorer", min: 500, next: 1000 },
  { level: 3, title: "AI Thinker", min: 1000, next: 2000 },
  { level: 4, title: "AI Practitioner", min: 2000, next: 3500 },
  { level: 5, title: "AI Fluent", min: 3500, next: null },
] as const;
export const levelFor = (xp: number) =>
  levelMilestones.slice().reverse().find((milestone) => xp >= milestone.min)!;

const badgesFor = (s: StudentState) => earnedBadgeIds(s);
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
  lockTerm: (id: string) => boolean;
  recordAchievement: (event: AchievementEvent) => void;
  markBriefRead: (id: string) => void;
  completeChallenge: (passed: boolean) => boolean;
  restoreHearts: () => void;
  reset: () => void;
  saveOnboarding: (progress: OnboardingProgress, dailyGoalMinutes?: number) => void;
  setDailyGoal: (minutes: number) => void;
  setQuizActive: (active: boolean) => void;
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
      lessonLearningSeconds:
        raw.lessonLearningSeconds && typeof raw.lessonLearningSeconds === "object"
          ? raw.lessonLearningSeconds
          : {},
      quizLearningSeconds:
        typeof raw.quizLearningSeconds === "number" && Number.isFinite(raw.quizLearningSeconds)
          ? raw.quizLearningSeconds
          : 0,
      completedLessons: Array.isArray(raw.completedLessons)
        ? raw.completedLessons
        : [],
      learnedVocabulary: Array.isArray(raw.learnedVocabulary)
        ? raw.learnedVocabulary
        : [],
      vocabularyUnlockTimes:
        raw.vocabularyUnlockTimes && typeof raw.vocabularyUnlockTimes === "object"
          ? raw.vocabularyUnlockTimes
          : {},
      unlockedBadges: Array.isArray(raw.unlockedBadges)
        ? raw.unlockedBadges
        : [],
      awardedRewards: Array.isArray(raw.awardedRewards)
        ? raw.awardedRewards
        : [],
      activityDates: Array.isArray(raw.activityDates) ? raw.activityDates : [],
      // Older versions recorded a daily reward only after the goal was met.
      goalMetDates: Array.isArray(raw.goalMetDates) ? raw.goalMetDates
        : Array.isArray(raw.awardedRewards) ? raw.awardedRewards
          .filter((r:unknown):r is string => typeof r === "string" && /^daily:\d{4}-\d{2}-\d{2}$/.test(r))
          .map((r:string) => r.slice(6)) : [],
      achievementEvents: Array.isArray(raw.achievementEvents) ? raw.achievementEvents
        .filter((e:unknown) => typeof e === "string" && (e === "lab-prompt" || e === "reference-source" || e.startsWith("lab-tool:"))) : [],
      readResearchBriefs: Array.isArray(raw.readResearchBriefs)
        ? [...new Set<string>(raw.readResearchBriefs.filter((id:unknown):id is string=>typeof id==="string"))] : [],
    };
  } catch {
    return initialStudent;
  }
}
function qualifyDay(s:StudentState,date:string):StudentState {
  if (!qualifiesForGoal(s.learningHistory[date] || 0,s.dailyGoalMinutes)) return s;
  let next=s.goalMetDates.includes(date) ? s : {...s,goalMetDates:[...s.goalMetDates,date]};
  const reward="daily:"+date;
  if (!next.awardedRewards.includes(reward)) {
    next={...next,xp:next.xp+50,awardedRewards:[...next.awardedRewards,reward]};
  }
  return next;
}
function todayState(s: StudentState, date = dateKey()): StudentState {
  const next=qualifyDay({...s,learningActivityDate:date,
    dailyLearningSeconds:s.learningHistory[date] || 0},date);
  return {...next,streak:goalStreak(next.goalMetDates,date),unlockedBadges:earnedBadgeIds(next)};
}

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState(initialStudent);
  const [hydrated, setHydrated] = useState(false);
  const [achievementQueue,setAchievementQueue] = useState<string[]>([]);
  const [quizActive,setQuizActiveState] = useState(false);
  const dismissAchievement=useCallback(()=>setAchievementQueue(q=>q.slice(1)),[]);
  const state = useRef(initialStudent);
  const pathname = usePathname();
  useEffect(() => {
    const s = todayState(parsed(localStorage.getItem(STORAGE_KEY)));
    state.current = s;
    localStorage.setItem(STORAGE_KEY,JSON.stringify(s));
    setStudent(s);
    setHydrated(true);
  }, []);
  const update = (fn: (s: StudentState) => StudentState) => {
    const latest = parsed(localStorage.getItem(STORAGE_KEY));
    const before=todayState(latest);
    const next=todayState(fn(before));
    const newlyEarned=next.unlockedBadges.filter(id=>!before.unlockedBadges.includes(id));
    if(newlyEarned.length) setAchievementQueue(q=>[...q,...newlyEarned]);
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
      (pathname === "/lingo" && quizActive) ||
      pathname === "/lab" ||
      pathname.startsWith("/research/") ||
      pathname === "/challenge" ||
      pathname.startsWith("/simulations/");
    // A challenge gate is not an activity until the course is unlocked.
    if (
      pathname === "/challenge" &&
      state.current.completedLessons.length < lessons.length
    )
      eligible = false;
    const activeLessonId = pathname.startsWith("/lesson/")
      ? pathname.split("/")[2] || null
      : null;
    const activeQuiz = pathname === "/lingo" && quizActive;
    if (activeLessonId) {
      const lessonIndex = lessons.findIndex((lesson) => lesson.id === activeLessonId);
      if (
        lessonIndex < 0 ||
        (lessonIndex > 0 &&
          !state.current.completedLessons.includes(lessons[lessonIndex - 1].id))
      )
        eligible = false;
    }
    const accrue = (from: number, to: number) => {
      if (to <= from) return;
      update((s) => {
        let next = {
          ...s,
          learningHistory: { ...s.learningHistory },
          lessonLearningSeconds: { ...s.lessonLearningSeconds },
          quizLearningSeconds: s.quizLearningSeconds,
          awardedRewards: [...s.awardedRewards],
        };
        if (activeLessonId) {
          next.lessonLearningSeconds[activeLessonId] =
            (next.lessonLearningSeconds[activeLessonId] || 0) + (to - from) / 1000;
        }
        if (activeQuiz) next.quizLearningSeconds += (to - from) / 1000;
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
          next=qualifyDay(next,key);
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
      // A focused lesson visit counts continuously, including quiet reading time.
      const end = activeLessonId || activeQuiz ? now : Math.min(now, lastActivity + 90000);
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
  }, [hydrated, pathname, quizActive]);
  const api: API = useMemo(
    () => ({
      student,
      hydrated,
      saveOnboarding: (onboarding, minutes) => { update(s => ({...s, onboarding, dailyGoalMinutes: isDailyGoal(minutes) ? minutes : s.dailyGoalMinutes})); },
      setDailyGoal: (minutes) => { if(isDailyGoal(minutes)) update(s => ({...s, dailyGoalMinutes: minutes})); },
      setQuizActive: setQuizActiveState,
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
          gained = 50 + (perfect ? 25 : 0);
          const next = {
            ...s,
            completedLessons: [...s.completedLessons, id],
            currentLessonId: null,
            xp: s.xp + gained,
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
          return next;
        });
        return gained;
      },
      learnTerm: (id) => {
        let granted = false;
        update((s) => {
          if (s.learnedVocabulary.includes(id)) return s;
          granted = true;
          const reward = `vocab:${id}`;
          const firstUnlock = !s.awardedRewards.includes(reward);
          const next = {
            ...s,
            learnedVocabulary: [...s.learnedVocabulary, id],
            vocabularyUnlockTimes: { ...s.vocabularyUnlockTimes, [id]: Date.now() },
            xp: s.xp + (firstUnlock ? 20 : 0),
            awardedRewards: firstUnlock ? [...s.awardedRewards, reward] : s.awardedRewards,
          };
          return next;
        });
        return granted;
      },
      lockTerm: (id) => {
        let locked = false;
        update((s) => {
          if (!s.learnedVocabulary.includes(id)) return s;
          locked = true;
          return {
            ...s,
            learnedVocabulary: s.learnedVocabulary.filter((termId) => termId !== id),
          };
        });
        return locked;
      },
      markBriefRead: (id) => {
        if (!research.some(brief=>brief.id===id)) return;
        update(s=>s.readResearchBriefs.includes(id) ? s :
          {...s,readResearchBriefs:[...s.readResearchBriefs,id]});
      },
      recordAchievement: (event) => {
        update(s=>s.achievementEvents.includes(event) ? s :
          {...s,achievementEvents:[...s.achievementEvents,event]});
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
          return next;
        });
        return granted;
      },
      restoreHearts: () => {
        update((s) => ({ ...s, hearts: s.maxHearts }));
      },
      reset: () => {
        setAchievementQueue([]);
        update(() => ({ ...initialStudent, learningActivityDate: dateKey() }));
      },
    }),
    [student, hydrated, setQuizActiveState],
  );
  return (
    <C.Provider value={api}>
      {children}
      {pathname.startsWith("/lesson/") && (() => {
        const lessonId = pathname.split("/")[2] || "";
        const lessonIndex = lessons.findIndex((lesson) => lesson.id === lessonId);
        const unlocked = lessonIndex === 0 || (
          lessonIndex > 0 &&
          student.completedLessons.includes(lessons[lessonIndex - 1].id)
        );
        return lessonIndex >= 0 && unlocked ? (
          <LearningTimeSummary
            key={lessonId}
            sessionKey={`lesson:${lessonId}`}
            totalLabel="Total Lesson Time"
            sessionLabel="This Session"
            totalSeconds={student.lessonLearningSeconds[lessonId] || 0}
            todaySeconds={student.dailyLearningSeconds}
            goalMinutes={student.dailyGoalMinutes}
          />
        ) : null;
      })()}
      {pathname === "/lingo" && quizActive && (
        <LearningTimeSummary
          key="glossary-quiz"
          sessionKey="glossary-quiz"
          totalLabel="All Quiz Time"
          sessionLabel="This Quiz Session"
          totalSeconds={student.quizLearningSeconds}
          todaySeconds={student.dailyLearningSeconds}
          goalMinutes={student.dailyGoalMinutes}
        />
      )}
      {achievementQueue[0] && <AchievementToast key={achievementQueue[0]}
        id={achievementQueue[0]} onDismiss={dismissAchievement}/>}
    </C.Provider>
  );
}
export const useStudent = () => {
  const x = useContext(C);
  if (!x) throw Error("StudentProvider missing");
  return x;
};
export { badgesFor };
