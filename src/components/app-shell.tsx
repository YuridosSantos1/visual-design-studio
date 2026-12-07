import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard, Package, ArrowLeftRight, ShoppingCart, ClipboardCheck,
  BarChart3, Sparkles, Bell, Search, Menu, X, Building2, ChevronDown,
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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="grid size-10 place-items-center rounded-lg bg-gradient-primary font-display text-lg font-bold text-primary-foreground">BT</div>
          <div className="min-w-0">
            <p className="font-display font-semibold leading-tight text-sidebar-accent-foreground">Stock Intelligence</p>
            <p className="text-xs text-sidebar-foreground/60">Controle. Eficiência. Rentabilidade.</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu"><X className="size-5" /></button>
        </div>
        <button className="mx-4 mb-4 flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2 text-left text-sm">
          <Building2 className="size-4 text-sidebar-primary" />
          <span className="min-w-0 flex-1 truncate">Matriz · Depósito Central</span>
          <ChevronDown className="size-4 opacity-60" />
        </button>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? path === "/" : path.startsWith(to);
            return (
              <Link key={to} to={to} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"}`}>
                <Icon className={`size-4 ${active ? "text-sidebar-primary" : ""}`} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="m-4 rounded-xl border border-sidebar-border bg-sidebar-accent p-4 text-sm">
          <p className="font-display font-semibold text-sidebar-accent-foreground">Plano Profissional</p>
          <p className="mt-1 text-xs text-sidebar-foreground/70">8.420 de 15.000 produtos</p>
          <div className="mt-3 h-1.5 rounded-full bg-sidebar"><div className="h-full w-[56%] rounded-full bg-gradient-primary" /></div>
        </div>
        <p className="px-6 pb-5 text-[11px] text-sidebar-foreground/50">Desenvolvido por Bruno Tavares Consultoria</p>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur sm:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu className="size-5" /></button>
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Buscar produto, SKU ou código de barras…" className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-hidden focus:ring-2 focus:ring-ring/40" />
          </div>
          <button className="relative ml-auto grid size-9 place-items-center rounded-lg border bg-card" aria-label="Notificações">
            <Bell className="size-4" />
            <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">7</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-semibold">BT</div>
            <div className="hidden text-sm leading-tight sm:block"><p className="font-medium">Bruno Tavares</p><p className="text-xs text-muted-foreground">Administrador</p></div>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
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

export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border bg-card p-5 shadow-card ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  ok: "bg-success/12 text-success",
  warn: "bg-warning/20 text-accent-foreground",
  bad: "bg-destructive/12 text-destructive",
  info: "bg-primary/12 text-primary",
  muted: "bg-muted text-muted-foreground",
} as const;
export type Tone = keyof typeof tones;
export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Btn({ children, variant = "primary" }: { children: ReactNode; variant?: "primary" | "outline" }) {
  return (
    <button className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 ${variant === "primary" ? "bg-gradient-primary text-primary-foreground" : "border bg-card"}`}>
      {children}
    </button>
  );
}
