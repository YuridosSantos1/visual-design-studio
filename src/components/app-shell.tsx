import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  ShoppingCart,
  ClipboardCheck,
  BarChart3,
  Sparkles,
  Bell,
  Search,
  Menu,
  X,
  Building2,
  ChevronDown,
} from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight },
  { to: "/compras", label: "Compras", icon: ShoppingCart },
  { to: "/inventario", label: "Inventário", icon: ClipboardCheck },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/assistente", label: "Assistente IA", icon: Sparkles },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen bg-background font-sans text-foreground">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="grid size-9 place-items-center rounded-lg border border-sidebar-border bg-sidebar-accent font-display text-sm font-bold text-sidebar-accent-foreground">
            BT
          </div>
          <p className="font-display text-sm font-semibold tracking-tight text-sidebar-accent-foreground">
            Stock Intelligence
          </p>
          <button
            className="ml-auto lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <button className="mx-3 mb-4 flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/70 px-3 py-2 text-left text-xs text-sidebar-foreground transition-colors hover:bg-sidebar-accent">
          <Building2 className="size-3.5 text-sidebar-foreground/70" />
          <span className="min-w-0 flex-1 truncate font-medium text-sidebar-accent-foreground">
            Matriz · Depósito Central
          </span>
          <ChevronDown className="size-3.5 opacity-50" />
        </button>

        <nav className="flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? path === "/" : path.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon
                  className={`size-4 ${active ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/60"}`}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border px-5 py-4 text-xs text-sidebar-foreground/55">
          <div className="flex items-center justify-between">
            <span>Capacidade</span>
            <span className="font-medium tabular-nums text-sidebar-foreground/80">8.420 / 15k</span>
          </div>
          <div className="mt-2 h-1 rounded-full bg-sidebar-accent">
            <div className="h-full w-[56%] rounded-full bg-sidebar-foreground/50" />
          </div>
        </div>
      </aside>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur sm:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu className="size-5" />
          </button>
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Buscar produto ou SKU…"
              className="w-full rounded-lg border bg-card py-1.5 pl-9 pr-3 text-sm outline-hidden transition-shadow focus:ring-2 focus:ring-foreground/15"
            />
          </div>
          <button
            className="relative ml-auto grid size-9 place-items-center rounded-lg border bg-card text-foreground/80 transition-colors hover:text-foreground"
            aria-label="Notificações"
          >
            <Bell className="size-4" />
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
          </button>
          <div className="flex items-center gap-2.5 pl-1">
            <div className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-semibold text-foreground">
              BT
            </div>
            <span className="hidden text-sm font-medium sm:inline">Bruno Tavares</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-border/90 bg-card p-5 shadow-card ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <h2 className="font-display font-semibold tracking-tight">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  ok: "bg-chart-1/18 text-success",
  warn: "bg-warning/10 text-warning",
  bad: "bg-destructive/14 text-destructive",
  info: "bg-chart-1/20 text-foreground",
  muted: "bg-muted text-mono-2",
} as const;
export type Tone = keyof typeof tones;
export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export const inputCls =
  "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring/40";

export function Btn({
  children,
  variant = "primary",
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  variant?: "primary" | "outline" | "highlight";
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const style =
    variant === "highlight"
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : variant === "primary"
        ? "bg-foreground text-background hover:bg-foreground/90"
        : "border bg-card text-foreground hover:bg-muted/60";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}
