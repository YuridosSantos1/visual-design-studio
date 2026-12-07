import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, Download, Plus, Sparkles } from "lucide-react";
import { Btn, PageHeader, Panel, Pill } from "@/components/app-shell";
import { alertas, curvaABC, kpis, movimento } from "@/lib/mock-data";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — BT Stock Intelligence" },
      { name: "description", content: "Indicadores de estoque, compras e logística em tempo real." },
      { property: "og:title", content: "Dashboard — BT Stock Intelligence" },
      { property: "og:description", content: "Indicadores de estoque, compras e logística em tempo real." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const abcColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

function Page() {
  return (
    <>
      <PageHeader title="Dashboard gerencial" subtitle="Atualizado há 2 minutos · Matriz · Depósito Central"
        actions={<><Btn variant="outline"><Download className="size-4" />Exportar</Btn><Btn><Plus className="size-4" />Nova movimentação</Btn></>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Panel key={k.label}>
            <p className="text-sm text-muted-foreground">{k.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{k.value}</p>
            <p className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${k.up ? "text-success" : "text-destructive"}`}>
              {k.up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}{k.delta} vs. mês anterior
            </p>
          </Panel>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Entradas x Saídas (mil un.)" className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={movimento}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--chart-1)" stopOpacity={0.35} /><stop offset="1" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--chart-2)" stopOpacity={0.35} /><stop offset="1" stopColor="var(--chart-2)" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area dataKey="entradas" name="Entradas" stroke="var(--chart-1)" strokeWidth={2} fill="url(#g1)" />
                <Area dataKey="saidas" name="Saídas" stroke="var(--chart-2)" strokeWidth={2} fill="url(#g2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Curva ABC (valor)">
          <div className="h-48">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={curvaABC} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {curvaABC.map((c, i) => <Cell key={c.name} fill={abcColors[i] ?? "var(--chart-1)"} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-2 text-sm">
            {curvaABC.map((c, i) => (
              <li key={c.name} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: abcColors[i] }} />
                <span className="font-medium">Classe {c.name}</span>
                <span className="text-muted-foreground">{c.itens}</span>
                <span className="ml-auto font-display font-semibold">{c.value}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Alertas ativos" action={<Pill tone="bad">7 novos</Pill>} className="xl:col-span-2">
          <ul className="divide-y">
            {alertas.map((a) => (
              <li key={a.titulo} className="flex items-center gap-3 py-3">
                <Pill tone={a.tone}>{a.titulo}</Pill>
                <span className="min-w-0 flex-1 truncate text-sm">{a.detalhe}</span>
                <button className="shrink-0 text-sm font-medium text-primary">Resolver</button>
              </li>
            ))}
          </ul>
        </Panel>
        <section className="rounded-xl bg-sidebar p-5 text-sidebar-foreground shadow-card">
          <p className="flex items-center gap-2 font-display font-semibold text-sidebar-accent-foreground"><Sparkles className="size-4 text-sidebar-primary" />Sugestão da IA</p>
          <p className="mt-3 text-sm leading-relaxed">A demanda de <b className="text-sidebar-accent-foreground">Parafuso sextavado 8mm</b> deve subir 18% nas próximas 3 semanas. Recomendo comprar <b className="text-sidebar-primary">2.800 un</b> da Ciser (melhor preço e prazo).</p>
          <button className="mt-5 w-full rounded-lg bg-gradient-primary py-2 text-sm font-medium text-primary-foreground">Gerar pedido de compra</button>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-sidebar-accent p-2"><p className="font-display text-lg font-semibold text-sidebar-accent-foreground">12</p>rupturas</div>
            <div className="rounded-lg bg-sidebar-accent p-2"><p className="font-display text-lg font-semibold text-sidebar-accent-foreground">0,8%</p>perdas</div>
            <div className="rounded-lg bg-sidebar-accent p-2"><p className="font-display text-lg font-semibold text-sidebar-accent-foreground">5</p>pedidos</div>
          </div>
        </section>
      </div>
    </>
  );
}
