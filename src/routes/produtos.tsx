import { createFileRoute } from "@tanstack/react-router";
import { Filter, Plus, ScanBarcode, Upload } from "lucide-react";
import { Btn, PageHeader, Panel, Pill } from "@/components/app-shell";
import { produtos } from "@/lib/mock-data";
export const Route = createFileRoute("/produtos")({
  head: () => ({
    meta: [
      { title: "Produtos — BT Stock Intelligence" },
      {
        name: "description",
        content: "Cadastro de produtos, categorias, marcas e níveis de estoque.",
      },
      { property: "og:title", content: "Produtos — BT Stock Intelligence" },
      {
        property: "og:description",
        content: "Cadastro de produtos, categorias, marcas e níveis de estoque.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const tabs = ["Produtos", "Categorias", "Marcas", "Fornecedores"];

function Page() {
  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="8.420 produtos cadastrados em 3 depósitos"
        actions={
          <>
            <Btn variant="outline">
              <ScanBarcode className="size-4" />
              Ler código
            </Btn>
            <Btn variant="outline">
              <Upload className="size-4" />
              Importar Excel/CSV
            </Btn>
            <Btn>
              <Plus className="size-4" />
              Novo produto
            </Btn>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {tabs.map((t, i) => (
          <button
            key={t}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${i === 0 ? "bg-foreground text-background" : "bg-card border"}`}
          >
            {t}
          </button>
        ))}
        <button className="ml-auto inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm">
          <Filter className="size-4" />
          Filtros
        </button>
      </div>
      <Panel className="overflow-x-auto p-0">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "SKU",
                "Produto",
                "Categoria",
                "Estoque",
                "Mín / Máx",
                "Custo médio",
                "ABC",
                "Status",
              ].map((h) => (
                <th key={h} className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {produtos.map((p) => {
              const pct = Math.min(100, (p.estoque / p.max) * 100);
              const barColor =
                p.tone === "bad"
                  ? "bg-destructive"
                  : p.tone === "warn"
                    ? "bg-warning"
                    : p.tone === "info"
                      ? "bg-primary"
                      : "bg-mono-2";
              return (
                <tr key={p.sku} className="hover:bg-muted/40">
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium">{p.nome}</p>
                    <p className="text-xs text-muted-foreground">{p.marca}</p>
                  </td>
                  <td className="px-5 py-3">{p.categoria}</td>
                  <td className="px-5 py-3">
                    <p className="font-display font-semibold">
                      {p.estoque.toLocaleString("pt-BR")}
                    </p>
                    <div className="mt-1 h-1 w-24 rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {p.min} / {p.max}
                  </td>
                  <td className="px-5 py-3">{p.custo}</td>
                  <td className="px-5 py-3">
                    <span className="grid size-7 place-items-center rounded-md bg-secondary font-display font-bold">
                      {p.abc}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Pill tone={p.tone}>{p.status}</Pill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t px-5 py-3 text-xs text-muted-foreground">
          <span>Mostrando 1–7 de 8.420</span>
          <span>Página 1 de 1.203</span>
        </div>
      </Panel>
    </>
  );
}
