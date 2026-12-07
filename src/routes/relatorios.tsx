import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Btn, PageHeader, Panel } from "@/components/app-shell";
import { ModernTooltip } from "@/components/modern-tooltip";
import { getMovimentoMensal, movimentoAnual } from "@/lib/mock-data";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — BT Stock Intelligence" },
      {
        name: "description",
        content: "Relatórios diários a anuais com exportação em Excel, CSV e PDF.",
      },
      { property: "og:title", content: "Relatórios — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Relatórios diários a anuais com exportação em Excel, CSV e PDF.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const periodos = ["Mensal", "Anual"] as const;
const relatorios = [
  "Posição de estoque",
  "Curva ABC",
  "Giro e cobertura",
  "Rupturas e perdas",
  "Custo médio",
  "Histórico de fornecedores",
];

function Page() {
  const [periodo, setPeriodo] = useState<(typeof periodos)[number]>("Anual");
  const data = periodo === "Anual" ? movimentoAnual : getMovimentoMensal("Dez");

  return (
    <>
      <PageHeader
        title="Relatórios"
        subtitle="Indicadores consolidados por período"
        actions={
          <>
            <Btn variant="outline">
              <FileSpreadsheet className="size-4" />
              Excel / CSV
            </Btn>
            <Btn>
              <FileText className="size-4" />
              PDF
            </Btn>
          </>
        }
      />
      <div className="mb-4 inline-flex flex-wrap rounded-lg border bg-card p-1">
        {periodos.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriodo(p)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              periodo === p
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title={periodo === "Anual" ? "Saídas por mês (2026)" : "Saídas de Dezembro"}
          subtitle="Clique no gráfico para alternar entre visão mensal e anual"
          className="xl:col-span-2"
        >
          <div
            className="h-72 cursor-pointer"
            onClick={() => setPeriodo((prev) => (prev === "Anual" ? "Mensal" : "Anual"))}
          >
            <ResponsiveContainer>
              <BarChart data={data} barGap={4}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="var(--mono-3)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--mono-3)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                  content={<ModernTooltip unit="mil un." />}
                />
                <Bar
                  dataKey="entradas"
                  name="Entradas"
                  fill="var(--mono-4)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="saidas"
                  name="Saídas"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Relatórios disponíveis">
          <ul className="divide-y">
            {relatorios.map((r) => (
              <li key={r} className="flex items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium">{r}</span>
                <button className="text-xs font-medium text-muted-foreground hover:text-foreground">
                  Gerar
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
