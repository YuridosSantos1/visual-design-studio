import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Btn, PageHeader, Panel } from "@/components/app-shell";
import { movimento } from "@/lib/mock-data";
export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — BT Stock Intelligence" },
      { name: "description", content: "Relatórios diários a anuais com exportação em Excel, CSV e PDF." },
      { property: "og:title", content: "Relatórios — BT Stock Intelligence" },
      { property: "og:description", content: "Relatórios diários a anuais com exportação em Excel, CSV e PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const periodos = ["Diário", "Mensal", "Trimestral", "Semestral", "Anual"];
const relatorios = ["Posição de estoque", "Curva ABC", "Giro e cobertura", "Rupturas e perdas", "Custo médio", "Histórico de fornecedores"];

function Page() {
  return (
    <>
      <PageHeader title="Relatórios" subtitle="Indicadores consolidados por período"
        actions={<><Btn variant="outline"><FileSpreadsheet className="size-4" />Excel / CSV</Btn><Btn><FileText className="size-4" />PDF</Btn></>} />
      <div className="mb-4 inline-flex flex-wrap rounded-lg border bg-card p-1">
        {periodos.map((p, i) => <button key={p} className={`rounded-md px-3 py-1.5 text-sm font-medium ${i === 1 ? "bg-gradient-primary text-primary-foreground" : "text-muted-foreground"}`}>{p}</button>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Saídas por mês" className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={movimento}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="saidas" name="Saídas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="entradas" name="Entradas" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Relatórios disponíveis">
          <ul className="divide-y">
            {relatorios.map((r) => (
              <li key={r} className="flex items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium">{r}</span>
                <button className="text-primary">Gerar</button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
