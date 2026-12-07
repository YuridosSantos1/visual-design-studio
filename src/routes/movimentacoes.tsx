import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, Repeat, Undo2 } from "lucide-react";
import { PageHeader, Panel, Pill } from "@/components/app-shell";
import { movimentacoes } from "@/lib/mock-data";
export const Route = createFileRoute("/movimentacoes")({
  head: () => ({
    meta: [
      { title: "Movimentações — BT Stock Intelligence" },
      {
        name: "description",
        content: "Entradas, saídas, devoluções e transferências entre depósitos.",
      },
      { property: "og:title", content: "Movimentações — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Entradas, saídas, devoluções e transferências entre depósitos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const acoes = [
  { label: "Entrada", desc: "Recebimento de NF", icon: ArrowDownToLine },
  { label: "Saída", desc: "Venda ou consumo", icon: ArrowUpFromLine },
  { label: "Devolução", desc: "Cliente ou fornecedor", icon: Undo2 },
  { label: "Transferência", desc: "Entre filiais e depósitos", icon: Repeat },
];

function Page() {
  return (
    <>
      <PageHeader title="Movimentações" subtitle="Histórico completo com rastreio por usuário" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {acoes.map(({ label, desc, icon: Icon }) => (
          <button
            key={label}
            className="group rounded-xl border border-border/90 bg-card p-5 text-left shadow-card transition-colors hover:border-foreground/35"
          >
            <div className="grid size-10 place-items-center rounded-lg bg-muted text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
              <Icon className="size-5" />
            </div>
            <p className="mt-4 font-display font-semibold">Nova {label.toLowerCase()}</p>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </button>
        ))}
      </div>
      <Panel title="Últimas movimentações" className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Código", "Tipo", "Produto", "Qtd.", "Origem / destino", "Usuário", "Data"].map(
                (h) => (
                  <th key={h} className="pb-3 font-medium">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y">
            {movimentacoes.map((m) => (
              <tr key={m.id}>
                <td className="py-3 font-mono text-xs text-muted-foreground">{m.id}</td>
                <td className="py-3">
                  <Pill tone={m.tone}>{m.tipo}</Pill>
                </td>
                <td className="py-3 font-medium">{m.produto}</td>
                <td className="py-3 font-display font-semibold">{m.qtd}</td>
                <td className="py-3 text-muted-foreground">{m.origem}</td>
                <td className="py-3">{m.usuario}</td>
                <td className="py-3 text-muted-foreground">{m.data}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
