import { createFileRoute } from "@tanstack/react-router";
import { Plus, Star } from "lucide-react";
import { Btn, PageHeader, Panel, Pill } from "@/components/app-shell";
import { cotacao, pedidos } from "@/lib/mock-data";
export const Route = createFileRoute("/compras")({
  head: () => ({
    meta: [
      { title: "Compras — BT Stock Intelligence" },
      {
        name: "description",
        content: "Solicitações, cotações, pedidos e comparação de fornecedores.",
      },
      { property: "og:title", content: "Compras — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Solicitações, cotações, pedidos e comparação de fornecedores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const etapas = ["Solicitação", "Cotação", "Aprovado", "Em trânsito", "Recebido"];

function Page() {
  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Do pedido de compra ao recebimento"
        actions={
          <Btn>
            <Plus className="size-4" />
            Nova solicitação
          </Btn>
        }
      />
      <div className="grid gap-3 sm:grid-cols-5">
        {etapas.map((e, i) => (
          <div key={e} className="rounded-xl border border-border/90 bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Etapa {i + 1}</p>
            <p className="font-display font-semibold">{e}</p>
            <p className="mt-2 font-display text-2xl font-bold text-foreground">
              {pedidos.filter((p) => p.etapa === e).length}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Pedidos e solicitações" className="overflow-x-auto xl:col-span-2">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {["Nº", "Fornecedor", "Itens", "Valor", "Etapa", "Previsão"].map((h) => (
                  <th key={h} className="pb-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-mono text-xs">{p.id}</td>
                  <td className="py-3 font-medium">{p.fornecedor}</td>
                  <td className="py-3">{p.itens}</td>
                  <td className="py-3 font-display font-semibold">{p.valor}</td>
                  <td className="py-3">
                    <Pill tone={p.tone}>{p.etapa}</Pill>
                  </td>
                  <td className="py-3 text-muted-foreground">{p.previsao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel
          title="Comparação · COT-208"
          action={<span className="text-xs text-muted-foreground">Parafuso 8mm</span>}
        >
          <ul className="space-y-3">
            {cotacao.map((c) => (
              <li
                key={c.fornecedor}
                className={`rounded-lg border p-3 ${c.melhor ? "border-primary/60 bg-primary/5" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate font-medium">{c.fornecedor}</p>
                  {c.melhor && <Pill tone="info">Melhor oferta</Pill>}
                </div>
                <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="font-display text-base font-semibold text-foreground">
                    {c.preco}
                  </span>
                  <span>{c.prazo}</span>
                  <span className="ml-auto inline-flex items-center gap-1">
                    <Star
                      className={`size-3.5 ${c.melhor ? "fill-primary text-primary" : "fill-mono-4 text-mono-3"}`}
                    />
                    {c.nota}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
