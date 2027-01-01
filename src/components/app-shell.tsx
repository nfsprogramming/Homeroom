import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { confirmAction } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAttendanceStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/attendance", label: "Take roll", icon: ClipboardCheck },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/roster", label: "Roster", icon: Users },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useAttendanceStore.getState().initialize();
    function syncIfVisible() {
      if (document.visibilityState === "visible") {
        void useAttendanceStore.getState().refresh();
      }
    }
    const timer = window.setInterval(syncIfVisible, 60_000);
    document.addEventListener("visibilitychange", syncIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncIfVisible);
    };
  }, []);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAttendanceStore((s) => s.user);
  const loading = useAttendanceStore((s) => s.loading);
  const error = useAttendanceStore((s) => s.error);

  useEffect(() => {
    if (user && error) toast.error(`Live sync failed: ${error}`);
  }, [user, error]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-muted-foreground">
        Connecting to your school register…
      </div>
    );
  }

  if (!user) return <SignIn />;

  return (
    <div className="flex min-h-dvh">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="surface-card sticky top-4 z-30 mx-4 flex h-16 items-center justify-between gap-4 rounded-full px-5 md:mx-auto md:w-[calc(100%-4rem)] md:max-w-[41rem]">
          <p className="shrink-0 text-xl leading-none font-bold tracking-tight">Homeroom</p>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                viewTransition
                activeOptions={{ exact: item.to === "/" }}
                className="pressable whitespace-nowrap rounded-full px-4 py-1.5 text-lg font-medium text-foreground/80 outline-none hover:bg-white/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40 [&.active]:bg-white [&.active]:font-semibold [&.active]:text-foreground [&.active]:shadow-[0_1px_3px_rgb(23_20_58/0.08)]"
              >
                {item.to === "/" ? "Today" : item.to === "/attendance" ? "Roll" : item.label}
              </Link>
            ))}
          </nav>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="More">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => {
                  void (async () => {
                    if (!(await confirmAction("Sign out of Homeroom?", "Sign out", false))) {
                      return;
                    }
                    try {
                      await useAttendanceStore.getState().signOut();
                    } catch (error: unknown) {
                      toast.error(error instanceof Error ? error.message : "Could not sign out");
                    }
                  })();
                }}
              >
                <LogOut className="size-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="mx-auto w-full max-w-[45rem] flex-1 px-4 pt-10 pb-24 md:px-8 md:pt-12 md:pb-12">
          <div key={pathname} className="page-in">
            {children}
          </div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 surface-card rounded-t-2xl md:hidden">
        <ul className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
          {NAV.map((item) => {
            const active =
              item.to === "/"
                ? pathname === "/"
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  viewTransition
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function SignIn() {
  const [registering, setRegistering] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const error = useAttendanceStore((s) => s.error);
  const signIn = useAttendanceStore((s) => s.signIn);
  const signUp = useAttendanceStore((s) => s.signUp);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (registering) {
        await signUp({ schoolName, email, password });
      } else {
        await signIn(email, password);
      }
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <section className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4 duration-500 w-full max-w-md surface-card rounded-2xl p-6 sm:p-10">
        <p className="text-3xl font-bold">Homeroom</p>
        <h1 className="mt-8 text-2xl">
          {registering ? "Set up your school" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {registering
            ? "Create a secure school account to start a private attendance register."
            : "Sign in to your school's attendance register."}
        </p>
        {error ? (
          <p role="alert" className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}. Please try again in a moment.
          </p>
        ) : null}
        <form className="mt-6 grid gap-4" onSubmit={(event) => void submit(event)}>
          {registering ? (
            <div className="grid gap-2">
              <Label htmlFor="school-name">School name</Label>
              <Input
                id="school-name"
                required
                minLength={2}
                maxLength={120}
                value={schoolName}
                onChange={(event) => setSchoolName(event.target.value)}
                autoComplete="organization"
              />
            </div>
          ) : null}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={registering ? 12 : 1}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={registering ? "new-password" : "current-password"}
            />
            {registering ? (
              <p className="text-xs text-muted-foreground">Use at least 12 characters.</p>
            ) : null}
          </div>
          <Button type="submit" className="mt-2 w-full" disabled={submitting}>
            {submitting ? "Please wait…" : registering ? "Create school account" : "Sign in"}
          </Button>
        </form>
        <button
          type="button"
          className="mt-6 min-h-12 w-full text-sm text-muted-foreground hover:text-foreground"
          onClick={() => setRegistering((value) => !value)}
        >
          {registering ? "Already have an account? Sign in" : "New school? Create an account"}
        </button>
      </section>
    </main>
  );
}
