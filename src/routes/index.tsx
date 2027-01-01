import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { formatLong, isSchoolDay, schoolDays, TERM_START, todayISO } from "@/lib/dates";
import { countsFor, dayCompletion, formatRate, reportsForStudents } from "@/lib/stats";
import { useAttendanceStore } from "@/lib/store";
import { studentName } from "@/lib/types";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const classes = useAttendanceStore((s) => s.classes);
  const students = useAttendanceStore((s) => s.students);
  const records = useAttendanceStore((s) => s.records);

  const today = todayISO();
  const schoolToday = isSchoolDay(today);
  const termDays = schoolDays(TERM_START, today);
  const allIds = students.map((s) => s.id);
  const term = countsFor(allIds, termDays, records);
  const marked = countsFor(allIds, [today], records).marked;
  const rows = classes.map((c) => {
    const ids = students.filter((s) => s.classId === c.id).map((s) => s.id);
    return { c, ...dayCompletion(ids, today, records) };
  });
  const next = rows.find((r) => r.marked < r.total);
  const atRisk = reportsForStudents(students, termDays, records)
    .filter((r) => r.atRisk)
    .sort((a, b) => (a.counts.rate ?? 100) - (b.counts.rate ?? 100));

  return (
    <div className="flex flex-col gap-6">
      <section className="relative isolate">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="pt-2">
            <p className="text-xl text-foreground/90 sm:text-2xl">{formatLong(today)}</p>
            <h1 className="mt-3 text-7xl leading-none tabular-nums sm:text-8xl">
              {schoolToday ? marked : "—"}
              {schoolToday ? <span className="text-4xl font-medium sm:text-5xl"> of {allIds.length}</span> : null}
            </h1>
            <p className="mt-2 text-xl sm:text-2xl">{schoolToday ? "students marked today" : "No school today"}</p>
            <Button asChild className="mt-6 h-14 w-52 bg-foreground text-xl shadow-none hover:bg-foreground/90">
              <Link to="/attendance" search={{ classId: next?.c.id }}>Take roll</Link>
            </Button>
          </div>
          <div className="surface-card grid h-56 w-full place-content-center justify-items-center gap-3 rounded-[2.5rem] sm:h-64 sm:w-64">
            <div className="relative size-40 sm:size-44">
              <svg viewBox="0 0 176 176" className="size-full -rotate-90" aria-hidden>
                <circle cx="88" cy="88" r="80" fill="none" strokeWidth="16" className="stroke-white/70" />
                <circle cx="88" cy="88" r="80" fill="none" strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={`${term.rate ?? 0} 100`} className="ring-draw stroke-primary" />
              </svg>
              <p className="absolute inset-0 grid place-items-center text-4xl font-semibold tabular-nums sm:text-5xl">{formatRate(term.rate)}</p>
            </div>
            <p className="text-lg sm:text-xl">term attendance</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {rows.map(({ c, marked: done, total }) => {
            const complete = total > 0 && done === total;
            return (
              <Link key={c.id} to="/attendance" search={{ classId: c.id }} className="surface-card pressable flex min-h-48 flex-col rounded-[2rem] p-6">
                <span className="text-2xl font-semibold">{c.name} {c.grade.replace(/^grade\s+/i, "")}</span>
                <span className="text-xl">
                  {!schoolToday ? "No school" : complete ? "Complete" : done === 0 ? "Not started" : `${done} of ${total}`}
                </span>
                <span className="mt-6 block h-2 overflow-hidden rounded-full bg-white">
                  <span className={`block h-2 rounded-full ${complete ? "bg-present" : "bg-primary"}`} style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                </span>
                <span className={`mt-auto pt-6 text-xl font-semibold ${complete ? "text-present" : "text-primary"}`}>
                  {complete ? "✓ View roll" : done === 0 ? "Start roll →" : "Finish roll →"}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {classes.length === 0 ? (
        <section className="surface-card rounded-[2rem] px-6 py-10 sm:px-10">
          <p className="text-sm font-medium text-primary">Your register is ready</p>
          <h2 className="mt-2 text-2xl sm:text-3xl">Start with your first class</h2>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground">
            Add a class and its students to begin taking attendance. Your school’s data is saved securely to its account.
          </p>
          <Button asChild className="mt-6">
            <Link to="/roster">Set up your roster</Link>
          </Button>
        </section>
      ) : null}
      {atRisk.length > 0 ? (
        <section className="rounded-[2rem] border border-white/90 bg-white/95 p-8 shadow-[0_12px_32px_rgb(56_44_140/0.08)]">
          <h2 className="text-3xl">Follow up</h2>
          <ul className="mt-4 divide-y divide-border">
            {atRisk.slice(0, 6).map((row) => (
              <li key={row.student.id} className="flex justify-between gap-4 py-4 text-xl">
                <span>{studentName(row.student)}</span>
                <span>{formatRate(row.counts.rate)} this term</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
