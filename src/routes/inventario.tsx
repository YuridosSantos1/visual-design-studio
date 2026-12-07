import { createFileRoute } from "@tanstack/react-router";
import { ScanBarcode } from "lucide-react";
import { Btn, PageHeader, Panel, Pill } from "@/components/app-shell";
export const Route = createFileRoute("/inventario")({
  head: () => ({
    meta: [
      { title: "Inventário — BT Stock Intelligence" },
      {
        name: "description",
        content: "Inventário geral e rotativo com identificação de divergências.",
      },
      { property: "og:title", content: "Inventário — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Inventário geral e rotativo com identificação de divergências.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const contagens = [
  { produto: "Cabo flexível 2,5mm", sistema: 84, contado: 84 },
  { produto: "Disjuntor bipolar 32A", sistema: 210, contado: 204 },
  { produto: "Tinta acrílica 18L", sistema: 36, contado: 36 },
  { produto: "Selante PU 400g", sistema: 18, contado: 21 },
  { produto: "Luva nitrílica c/100", sistema: 940, contado: 932 },
];

function Page() {
  return (
    <>
      <PageHeader
        title="Inventário"
        subtitle="Rotativo semanal · Corredor B · iniciado hoje às 08:00"
        actions={
          <Btn>
            <ScanBarcode className="size-4" />
            Escanear item
          </Btn>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-muted-foreground">Itens contados</p>
          <p className="mt-2 font-display text-3xl font-bold">342 / 480</p>
          <div className="mt-3 h-2 rounded-full bg-muted">
            <div className="h-full w-[71%] rounded-full bg-foreground" />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">Divergências</p>
          <p className="mt-2 font-display text-3xl font-bold text-destructive">14</p>
          <p className="text-xs text-muted-foreground">R$ 1.284 em diferença</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">Acuracidade da contagem</p>
          <p className="mt-2 font-display text-3xl font-bold text-success">97,1%</p>
          <p className="text-xs text-muted-foreground">Meta: 98%</p>
        </Panel>
      </div>
      <Panel title="Contagem em andamento" className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Produto", "Sistema", "Contado", "Diferença", "Situação"].map((h) => (
                <th key={h} className="pb-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {contagens.map((c) => {
              const d = c.contado - c.sistema;
              return (
                <tr key={c.produto}>
                  <td className="py-3 font-medium">{c.produto}</td>
                  <td className="py-3">{c.sistema}</td>
                  <td className="py-3">{c.contado}</td>
                  <td
                    className={`py-3 font-display font-semibold ${d === 0 ? "text-muted-foreground" : d < 0 ? "text-destructive" : "text-warning"}`}
                  >
                    {d > 0 ? `+${d}` : d}
                  </td>
                  <td className="py-3">
                    {d === 0 ? (
                      <Pill tone="ok">Conferido</Pill>
                    ) : (
                      <Pill tone="bad">Divergente</Pill>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
