import { createFileRoute } from "@tanstack/react-router";
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Send, Sparkles } from "lucide-react";
import { PageHeader, Panel } from "@/components/app-shell";
import { ModernTooltip } from "@/components/modern-tooltip";
import { previsao } from "@/lib/mock-data";

export const Route = createFileRoute("/assistente")({
  head: () => ({
    meta: [
      { title: "Assistente IA — BT Stock Intelligence" },
      {
        name: "description",
        content: "Consultas, análises, previsão de demanda e recomendações gerenciais.",
      },
      { property: "og:title", content: "Assistente IA — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Consultas, análises, previsão de demanda e recomendações gerenciais.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const sugestoes = [
  "Quais produtos vão faltar esta semana?",
  "Compare fornecedores de elétrica",
  "Onde estou perdendo dinheiro?",
];

function Page() {
  return (
    <>
      <PageHeader
        title="Assistente IA"
        subtitle="Pergunte qualquer coisa sobre seu estoque e suas compras"
      />
      <div className="grid gap-4 xl:grid-cols-5">
        <Panel className="flex min-h-[520px] flex-col xl:col-span-3">
          <div className="flex-1 space-y-4">
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-secondary px-4 py-3 text-sm">
              Quais itens devo comprar nos próximos 15 dias?
            </div>
            <div className="flex gap-3">
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-background">
                <Sparkles className="size-4" />
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm border px-4 py-3 text-sm leading-relaxed">
                Com base no histórico de 12 meses e na sazonalidade de dezembro, recomendo:
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>
                    <b>Parafuso sextavado 8mm</b> — 2.800 un · Ciser · R$ 1.092
                  </li>
                  <li>
                    <b>Selante PU 400g</b> — 150 un · Tekbond · R$ 3.255
                  </li>
                  <li>
                    <b>Tinta acrílica 18L</b> — 40 un · Suvinil · R$ 12.480
                  </li>
                </ul>
                <p className="mt-2 text-muted-foreground">
                  Isso evita 3 rupturas previstas e mantém a cobertura em 30 dias.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {sugestoes.map((s) => (
              <button
                key={s}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl border bg-background p-2">
            <input
              placeholder="Pergunte ao assistente…"
              className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-hidden"
            />
            <button
              className="grid size-9 place-items-center rounded-lg bg-foreground text-background transition-colors hover:bg-foreground/90"
              aria-label="Enviar"
            >
              <Send className="size-4" />
            </button>
          </div>
        </Panel>
        <Panel title="Previsão de demanda · Parafuso 8mm" className="xl:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={previsao} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="sem"
                  stroke="var(--mono-3)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis stroke="var(--mono-3)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ModernTooltip unit="un" />} />
                <Line
                  type="monotone"
                  dataKey="real"
                  name="Real"
                  stroke="var(--mono-2)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="previsto"
                  name="Previsto"
                  stroke="var(--primary)"
                  strokeWidth={2.25}
                  strokeDasharray="5 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Confiança do modelo: <b className="text-foreground">91%</b> · tendência de alta de{" "}
            <b className="text-success">18%</b>.
          </p>
        </Panel>
      </div>
    </>
  );
}
