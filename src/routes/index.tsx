import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, Calendar, Download, Plus, Sparkles } from "lucide-react";
import { Btn, PageHeader, Panel, Pill } from "@/components/app-shell";
import { ModernTooltip } from "@/components/modern-tooltip";
import { getMovimentoMensal, movimentoAnual } from "@/lib/mock-data";
import {
  alertasDe,
  curvaABC as classificarABC,
  formatBRL,
  indicadores,
  valorTotal,
} from "@/lib/estoque";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — BT Stock Intelligence" },
      {
        name: "description",
        content: "Indicadores de estoque, compras e logística em tempo real.",
      },
      { property: "og:title", content: "Dashboard — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Indicadores de estoque, compras e logística em tempo real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const abcMonochrome = ["var(--primary)", "var(--mono-3)", "var(--mono-5)"];

function Page() {
  const { produtos, movimentos } = useStore();
  const ind = useMemo(() => indicadores(produtos), [produtos]);
  const alertas = useMemo(() => alertasDe(produtos, movimentos), [produtos, movimentos]);
  const kpis = [
    {
      label: "Valor do estoque",
      value: formatBRL(ind.valor),
      delta: `${ind.itens} produtos`,
      up: true,
      important: false,
    },
    {
      label: "Itens em falta",
      value: String(ind.emFalta),
      delta: "abaixo do mínimo",
      up: false,
      important: ind.emFalta > 0,
    },
    {
      label: "Itens em excesso",
      value: String(ind.emExcesso),
      delta: "acima do máximo",
      up: false,
      important: false,
    },
    {
      label: "Itens classe A",
      value: String(ind.classeA),
      delta: "maior valor",
      up: true,
      important: false,
    },
  ];
  const abc = useMemo(() => {
    const classes = classificarABC(produtos);
    const total = valorTotal(produtos);
    return (["A", "B", "C"] as const).map((c) => {
      const itens = produtos.filter((p) => classes[p.id] === c);
      const valor = valorTotal(itens);
      return {
        name: c,
        itens: `${itens.length} ${itens.length === 1 ? "item" : "itens"}`,
        value: total > 0 ? Math.round((valor / total) * 100) : 0,
        important: c === "A",
      };
    });
  }, [produtos]);
  const [viewMode, setViewMode] = useState<"anual" | "mensal">("anual");
  const [selectedMonth, setSelectedMonth] = useState("Dez");
  const hoveredMonthRef = useRef<string | null>(null);

  const chartData = useMemo(
    () => (viewMode === "anual" ? movimentoAnual : getMovimentoMensal(selectedMonth)),
    [viewMode, selectedMonth],
  );

  const totals = useMemo(
    () =>
      chartData.reduce(
        (acc, item) => ({
          entradas: acc.entradas + item.entradas,
          saidas: acc.saidas + item.saidas,
        }),
        { entradas: 0, saidas: 0 },
      ),
    [chartData],
  );

  const monthMeta = movimentoAnual.find((m) => m.mes === selectedMonth);
  const highPriorityAlerts = alertas.filter((a) => a.priority === "high");

  const handleChartClick = () => {
    if (viewMode === "anual") {
      if (
        hoveredMonthRef.current &&
        movimentoAnual.some((m) => m.mes === hoveredMonthRef.current)
      ) {
        setSelectedMonth(hoveredMonthRef.current);
      }
      setViewMode("mensal");
    } else {
      hoveredMonthRef.current = null;
      setViewMode("anual");
    }
  };

  return (
    <>
      <PageHeader
        title="Visão geral"
        subtitle="Matriz · Depósito Central"
        actions={
          <>
            <Btn variant="outline">
              <Download className="size-4" />
              Exportar
            </Btn>
            <Btn>
              <Plus className="size-4" />
              Nova movimentação
            </Btn>
          </>
        }
      />

      {/* Faixa compacta monocromática de KPIs (atenção apenas no indicador crítico) */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="flex items-baseline justify-between rounded-xl border border-border/90 bg-card px-4 py-3.5 shadow-card"
          >
            <div>
              <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
              <p className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
                {k.value}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                k.important ? "bg-warning/15 text-accent-foreground" : "bg-muted text-mono-2"
              }`}
            >
              {k.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {k.delta}
            </span>
          </div>
        ))}
      </div>

      {/* Foco central: Gráfico moderno interativo com visão anual e mensal ao clicar */}
      <Panel
        className="mt-5"
        title="Fluxo de estoque (mil un.)"
        subtitle={
          viewMode === "anual"
            ? "Visão anual · Clique em qualquer mês no gráfico para abrir o detalhe mensal"
            : `Visão mensal · ${monthMeta?.fullName ?? selectedMonth} · Clique no gráfico para voltar à visão anual`
        }
        action={
          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden items-center gap-4 text-xs sm:flex">
              <span className="flex items-center gap-1.5 text-foreground">
                <span className="size-2 rounded-full bg-primary" />
                Saídas:{" "}
                <b className="font-display tabular-nums">{totals.saidas.toLocaleString("pt-BR")}</b>
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full bg-mono-3" />
                Entradas:{" "}
                <b className="font-display tabular-nums text-foreground">
                  {totals.entradas.toLocaleString("pt-BR")}
                </b>
              </span>
            </div>

            <div
              className="inline-flex rounded-lg border bg-muted/60 p-0.5 text-xs"
              role="group"
              aria-label="Período do gráfico"
            >
              <button
                type="button"
                onClick={() => setViewMode("mensal")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === "mensal"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                onClick={() => setViewMode("anual")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === "anual"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Anual
              </button>
            </div>
          </div>
        }
      >
        {viewMode === "mensal" && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="size-3.5" />
              Mês:
            </span>
            {movimentoAnual.map((m) => (
              <button
                key={m.mes}
                type="button"
                onClick={() => setSelectedMonth(m.mes)}
                className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                  selectedMonth === m.mes
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {m.mes}
              </button>
            ))}
          </div>
        )}

        <div
          className="h-80 cursor-pointer select-none"
          role="button"
          tabIndex={0}
          aria-label={
            viewMode === "anual"
              ? "Alternar para visão mensal do gráfico"
              : "Alternar para visão anual do gráfico"
          }
          onClick={handleChartClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleChartClick();
            }
          }}
          title={
            viewMode === "anual"
              ? "Clique para ver a visão mensal"
              : "Clique para voltar à visão anual"
          }
        >
          <ResponsiveContainer>
            <LineChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              onMouseMove={(state) => {
                hoveredMonthRef.current = state?.activeLabel ? String(state.activeLabel) : null;
              }}
              onMouseLeave={() => {
                hoveredMonthRef.current = null;
              }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--mono-3)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke="var(--mono-3)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ stroke: "var(--mono-4)", strokeWidth: 1, strokeDasharray: "3 3" }}
                content={<ModernTooltip unit="mil un." />}
              />
              <Line
                type="monotone"
                dataKey="entradas"
                name="Entradas"
                stroke="var(--mono-3)"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 4, fill: "var(--mono-2)", stroke: "var(--card)", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="saidas"
                name="Saídas"
                stroke="var(--primary)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Bloco secundário enxuto: apenas alertas prioritários + Curva ABC & recomendação */}
      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Panel
          title="Alertas prioritários"
          action={<Pill tone="bad">{highPriorityAlerts.length} críticos</Pill>}
          className="xl:col-span-7"
        >
          <ul className="divide-y">
            {highPriorityAlerts.map((a) => (
              <li key={a.titulo} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                <Pill tone={a.tone}>{a.titulo}</Pill>
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{a.detalhe}</span>
                <Link
                  to="/produtos"
                  className="shrink-0 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Ver item
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Curva ABC & ação" className="flex flex-col justify-between xl:col-span-5">
          <div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              {abc.map((c, i) => (
                <div
                  key={c.name}
                  style={{ width: `${c.value}%`, backgroundColor: abcMonochrome[i] }}
                  title={`Classe ${c.name}: ${c.value}%`}
                />
              ))}
            </div>
            <ul className="mt-4 space-y-2 text-xs">
              {abc.map((c, i) => (
                <li key={c.name} className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: abcMonochrome[i] }}
                  />
                  <span
                    className={
                      c.important ? "font-medium text-foreground" : "text-muted-foreground"
                    }
                  >
                    Classe {c.name}
                  </span>
                  <span className="text-muted-foreground">· {c.itens}</span>
                  <span className="ml-auto font-display font-semibold tabular-nums text-foreground">
                    {c.value}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-success">
                <Sparkles className="size-3.5 text-primary" />
                Sugestão da IA
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                Comprar <b className="text-foreground">2.800 un</b> de Parafuso 8mm (Ciser)
              </p>
            </div>
            <Link
              to="/compras"
              className="shrink-0 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90"
            >
              Gerar pedido
            </Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
