import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import {
  WORKOUTS,
  WORKOUT_TYPES,
  DAY_NAMES,
  DAY_NAMES_LONG,
  ymd,
  type WorkoutType,
} from "@/lib/plan";
import { useSchedule, useLogs, computeStreak, computeConsistency, type DayLog } from "@/lib/storage";

export const Route = createFileRoute("/")({
  component: App,
});

type Tab = "today" | "calendar" | "plan";

function App() {
  const [tab, setTab] = useState<Tab>("today");
  const [today, setToday] = useState<Date>(() => new Date());
  const { schedule, hydrated: sh, update: updateSchedule } = useSchedule();
  const { logs, hydrated: lh, setLog } = useLogs();

  // Refresh "today" if the app is left open past midnight
  useEffect(() => {
    const t = setInterval(() => setToday(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  if (!sh || !lh) {
    return <div className="min-h-dvh bg-background" />;
  }

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <main className="flex-1 pb-24">
        {tab === "today" && (
          <TodayView
            today={today}
            schedule={schedule}
            logs={logs}
            setLog={setLog}
          />
        )}
        {tab === "calendar" && (
          <CalendarView today={today} schedule={schedule} logs={logs} setLog={setLog} />
        )}
        {tab === "plan" && (
          <PlanView schedule={schedule} updateSchedule={updateSchedule} />
        )}
      </main>
      <TabBar tab={tab} setTab={setTab} />
    </div>
  );
}

/* ---------------- Tab bar ---------------- */

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const items: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "today", label: "Today", icon: <FlameIcon /> },
    { id: "calendar", label: "Calendar", icon: <CalendarIcon /> },
    { id: "plan", label: "Plan", icon: <DumbbellIcon /> },
  ];
  return (
    <nav
      className="fixed bottom-0 inset-x-0 border-t border-border bg-card/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-3 max-w-xl mx-auto">
        {items.map((it) => {
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setTab(it.id)}
              className={`flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <span className={`transition-transform ${active ? "scale-110" : ""}`}>{it.icon}</span>
              {it.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------------- Today ---------------- */

function TodayView({
  today,
  schedule,
  logs,
  setLog,
}: {
  today: Date;
  schedule: Record<number, WorkoutType>;
  logs: Record<string, DayLog>;
  setLog: (date: string, patch: Partial<DayLog> & { workout: WorkoutType }) => void;
}) {
  const key = ymd(today);
  const log = logs[key];
  const workout: WorkoutType = log?.workout ?? schedule[today.getDay()];
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState(log?.notes ?? "");
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    setNotes(log?.notes ?? "");
  }, [log?.notes]);

  const streak = useMemo(() => computeStreak(logs, schedule, today), [logs, schedule, today]);
  const week = useMemo(() => computeConsistency(logs, schedule, 7, today), [logs, schedule, today]);
  const month = useMemo(() => computeConsistency(logs, schedule, 30, today), [logs, schedule, today]);

  const plan = workout === "Rest" ? null : WORKOUTS[workout];

  const toggleDone = () => {
    setLog(key, { workout, done: !log?.done });
  };
  const saveNotes = () => {
    setLog(key, { workout, notes });
    setNotesOpen(false);
  };
  const changeWorkout = (w: WorkoutType) => {
    setLog(key, { workout: w });
    setSwapping(false);
  };

  return (
    <div className="px-5 pt-8 pb-4 max-w-xl mx-auto">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {DAY_NAMES_LONG[today.getDay()]}
          </p>
          <h1 className="font-display text-3xl font-bold mt-1">
            {today.toLocaleDateString(undefined, { month: "long", day: "numeric" })}
          </h1>
        </div>
        <StreakBadge streak={streak} />
      </div>

      {/* Big workout card */}
      <div className="mt-6 rounded-3xl bg-card border border-border overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Today's session</p>
              <h2 className="font-display text-5xl font-bold mt-1 truncate">
                {workout}
                {plan?.hasAbs && <span className="text-primary"> + Abs</span>}
              </h2>
              {plan && <p className="text-sm text-muted-foreground mt-2">{plan.subtitle}</p>}
              {!plan && (
                <p className="text-sm text-muted-foreground mt-2">Recovery day. Walk, sleep, eat protein.</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            <button
              onClick={toggleDone}
              className={`flex-1 h-14 rounded-2xl font-display font-bold text-lg transition-all active:scale-[0.98] ${
                log?.done
                  ? "bg-[var(--color-success)] text-primary-foreground"
                  : workout === "Rest"
                  ? "bg-[var(--color-rest)] text-primary-foreground"
                  : "bg-primary text-primary-foreground"
              }`}
            >
              {log?.done ? "✓ Done" : workout === "Rest" ? "Rested" : "Mark done"}
            </button>
            <button
              onClick={() => setSwapping(true)}
              aria-label="Swap workout"
              className="h-14 w-14 rounded-2xl bg-secondary text-secondary-foreground grid place-items-center active:scale-95"
            >
              <SwapIcon />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Feeling different today? Tap swap to change the workout.
          </p>
        </div>

        {plan && (
          <div className="border-t border-border p-6">
            <h3 className="font-display font-semibold text-sm uppercase tracking-widest text-muted-foreground">
              Workout
            </h3>
            <ul className="mt-3 divide-y divide-border">
              {plan.exercises.map((ex) => (
                <li key={ex.name} className="py-3">
                  <div className="flex justify-between items-baseline gap-4">
                    <p className="font-medium">{ex.name}</p>
                    <p className="text-sm text-primary font-mono shrink-0">{ex.sets}</p>
                  </div>
                  {ex.swap && (
                    <p className="text-xs text-muted-foreground mt-1">alt: {ex.swap}</p>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 text-xs text-muted-foreground">
              <p><span className="text-foreground font-semibold">Warm-up:</span> {plan.warmup}</p>
              <p><span className="text-foreground font-semibold">Stretches:</span> {plan.stretches}</p>
              <p className="text-primary/80 italic">💡 {plan.tip}</p>
            </div>
          </div>
        )}
      </div>

      {/* Consistency cards */}
      <div className="grid grid-cols-2 gap-3 mt-5">
        <StatCard label="This week" value={`${week.pct}%`} sub={`${week.hit}/${week.total} sessions`} />
        <StatCard label="Last 30 days" value={`${month.pct}%`} sub={`${month.hit}/${month.total} sessions`} />
      </div>

      {/* Notes */}
      <div className="mt-5 rounded-3xl bg-card border border-border p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold">Notes <span className="text-muted-foreground text-xs font-normal">(optional)</span></h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {log?.notes ? "Tap to edit" : "Log weights, feel, whatever."}
            </p>
          </div>
          <button
            onClick={() => setNotesOpen((v) => !v)}
            className="h-10 px-4 rounded-full bg-secondary text-secondary-foreground text-sm font-medium active:scale-95"
          >
            {notesOpen ? "Close" : log?.notes ? "Edit" : "Add"}
          </button>
        </div>
        {notesOpen && (
          <div className="mt-4">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="e.g. Bench 80kg × 7. Felt strong. Sleep 7h."
              className="w-full rounded-2xl bg-background border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 resize-none"
            />
            <button
              onClick={saveNotes}
              className="mt-3 w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold active:scale-[0.98]"
            >
              Save note
            </button>
          </div>
        )}
        {!notesOpen && log?.notes && (
          <p className="mt-3 text-sm whitespace-pre-wrap text-foreground/90">{log.notes}</p>
        )}
      </div>

      {swapping && (
        <Sheet onClose={() => setSwapping(false)} title="Change today's workout">
          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_TYPES.map((w) => (
              <button
                key={w}
                onClick={() => changeWorkout(w)}
                className={`h-16 rounded-2xl font-display font-bold text-lg border transition-colors ${
                  w === workout
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-secondary-foreground border-border"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Changing here only affects today. Set your recurring weekly split in the Plan tab.
          </p>
        </Sheet>
      )}
    </div>
  );
}

function StreakBadge({ streak }: { streak: number }) {
  return (
    <div className="flex items-center gap-2 bg-accent/15 border border-accent/30 rounded-full px-3 py-1.5">
      <span className="text-lg leading-none">🔥</span>
      <div className="leading-tight">
        <p className="text-lg font-display font-bold text-accent">{streak}</p>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground -mt-0.5">
          day{streak === 1 ? "" : "s"}
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="font-display text-3xl font-bold mt-1">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{sub}</p>
    </div>
  );
}

/* ---------------- Calendar ---------------- */

function CalendarView({
  today,
  schedule,
  logs,
  setLog,
}: {
  today: Date;
  schedule: Record<number, WorkoutType>;
  logs: Record<string, DayLog>;
  setLog: (date: string, patch: Partial<DayLog> & { workout: WorkoutType }) => void;
}) {
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string | null>(null);

  const monthDays = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const startPad = first.getDay(); // 0=Sun
    const days: (Date | null)[] = [];
    for (let i = 0; i < startPad; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) {
      days.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    }
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [cursor]);

  const monthLogs = useMemo(() => {
    // Consistency for this displayed month up to today
    let hit = 0;
    let total = 0;
    for (const d of monthDays) {
      if (!d) continue;
      if (d > today) continue;
      const key = ymd(d);
      const log = logs[key];
      const planned = log?.workout ?? schedule[d.getDay()];
      if (planned !== "Rest") {
        total++;
        if (log?.done) hit++;
      }
    }
    return { hit, total, pct: total ? Math.round((hit / total) * 100) : 0 };
  }, [monthDays, logs, schedule, today]);

  const selectedDate = selected ? new Date(selected + "T00:00:00") : null;
  const selectedLog = selected ? logs[selected] : null;
  const selectedWorkout: WorkoutType | null = selectedDate
    ? selectedLog?.workout ?? schedule[selectedDate.getDay()]
    : null;

  return (
    <div className="px-5 pt-8 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))
          }
          className="h-10 w-10 rounded-full bg-secondary grid place-items-center active:scale-95"
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1 className="font-display text-2xl font-bold">
          {cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </h1>
        <button
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))
          }
          className="h-10 w-10 rounded-full bg-secondary grid place-items-center active:scale-95"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-widest text-muted-foreground">
        {DAY_NAMES.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {monthDays.map((d, i) => {
          if (!d) return <div key={i} />;
          const key = ymd(d);
          const log = logs[key];
          const workout: WorkoutType = log?.workout ?? schedule[d.getDay()];
          const isToday = ymd(d) === ymd(today);
          const isFuture = d > today;
          const done = log?.done;
          const rest = workout === "Rest";

          return (
            <button
              key={i}
              onClick={() => setSelected(key)}
              className={`aspect-square rounded-xl relative flex flex-col items-center justify-center text-xs font-medium border transition-all ${
                done
                  ? "bg-[var(--color-success)]/20 border-[var(--color-success)]/60 text-foreground"
                  : rest
                  ? "bg-secondary/40 border-transparent text-muted-foreground"
                  : isFuture
                  ? "bg-transparent border-border/60 text-muted-foreground"
                  : "bg-card border-border text-foreground"
              } ${isToday ? "ring-2 ring-primary" : ""}`}
            >
              <span className="font-display text-sm">{d.getDate()}</span>
              <span className={`text-[9px] mt-0.5 leading-none ${done ? "text-[var(--color-success)]" : "opacity-70"}`}>
                {rest ? "·" : workout[0]}
              </span>
              {done && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" />}
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl bg-card border border-border p-5">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Month consistency</p>
            <p className="font-display text-4xl font-bold mt-1">{monthLogs.pct}%</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {monthLogs.hit} of {monthLogs.total} sessions
          </p>
        </div>
        <div className="mt-3 h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${monthLogs.pct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <LegendDot className="bg-[var(--color-success)]" label="Trained" />
        <LegendDot className="bg-primary" label="Today" />
        <LegendDot className="bg-secondary" label="Rest" />
      </div>

      {selected && selectedDate && selectedWorkout && (
        <Sheet
          onClose={() => setSelected(null)}
          title={selectedDate.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        >
          <DayEditor
            date={selected}
            workout={selectedWorkout}
            log={selectedLog ?? null}
            onChange={(patch) => setLog(selected, { workout: selectedWorkout, ...patch })}
          />
        </Sheet>
      )}
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${className}`} />
      <span>{label}</span>
    </div>
  );
}

function DayEditor({
  workout,
  log,
  onChange,
}: {
  date: string;
  workout: WorkoutType;
  log: DayLog | null;
  onChange: (patch: Partial<DayLog> & { workout?: WorkoutType }) => void;
}) {
  const [notes, setNotes] = useState(log?.notes ?? "");
  useEffect(() => setNotes(log?.notes ?? ""), [log?.notes]);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Workout</p>
        <div className="grid grid-cols-3 gap-2">
          {WORKOUT_TYPES.map((w) => (
            <button
              key={w}
              onClick={() => onChange({ workout: w })}
              className={`h-11 rounded-xl text-sm font-display font-semibold border ${
                w === workout
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-secondary text-secondary-foreground border-border"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => onChange({ done: !log?.done })}
        className={`w-full h-12 rounded-xl font-display font-bold ${
          log?.done ? "bg-[var(--color-success)] text-primary-foreground" : "bg-primary text-primary-foreground"
        }`}
      >
        {log?.done ? "✓ Marked as done" : "Mark as done"}
      </button>

      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Notes</p>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => onChange({ notes })}
          placeholder="Optional"
          className="w-full rounded-xl bg-background border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 resize-none"
        />
      </div>
    </div>
  );
}

/* ---------------- Plan ---------------- */

function PlanView({
  schedule,
  updateSchedule,
}: {
  schedule: Record<number, WorkoutType>;
  updateSchedule: (dow: number, w: WorkoutType) => void;
}) {
  const [editing, setEditing] = useState<number | null>(null);

  return (
    <div className="px-5 pt-8 max-w-xl mx-auto">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Your split</p>
      <h1 className="font-display text-3xl font-bold mt-1">Weekly plan</h1>
      <p className="text-sm text-muted-foreground mt-2">
        Tap any day to change what you train. Keep at least one rest day between Legs and Lower.
      </p>

      <div className="mt-6 space-y-2">
        {[1, 2, 3, 4, 5, 6, 0].map((dow) => {
          const w = schedule[dow];
          return (
            <button
              key={dow}
              onClick={() => setEditing(dow)}
              className="w-full flex items-center justify-between rounded-2xl bg-card border border-border p-4 active:scale-[0.99] transition-transform"
            >
              <div className="text-left">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {DAY_NAMES_LONG[dow]}
                </p>
                <p className="font-display text-2xl font-bold mt-0.5">
                  {w}
                  {w !== "Rest" && WORKOUTS[w].hasAbs && (
                    <span className="text-primary text-base"> + Abs</span>
                  )}
                </p>
              </div>
              <span className="text-muted-foreground">›</span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-8">
        Everything stays on this device. No accounts, no cloud.
      </p>

      {editing !== null && (
        <Sheet onClose={() => setEditing(null)} title={DAY_NAMES_LONG[editing]}>
          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_TYPES.map((w) => (
              <button
                key={w}
                onClick={() => {
                  updateSchedule(editing, w);
                  setEditing(null);
                }}
                className={`h-16 rounded-2xl font-display font-bold text-lg border ${
                  w === schedule[editing]
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-secondary-foreground border-border"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}

/* ---------------- Sheet ---------------- */

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <div
        className="relative w-full max-w-xl bg-card border-t border-border rounded-t-3xl p-5 pb-8 animate-in slide-in-from-bottom duration-200"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1.5rem)" }}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-border mb-4" />
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="h-9 w-9 rounded-full bg-secondary grid place-items-center text-lg"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Icons ---------------- */

function FlameIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
function DumbbellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4v16M2 8v8M18 4v16M22 8v8M6 12h12" />
    </svg>
  );
}
function SwapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3" />
    </svg>
  );
}
