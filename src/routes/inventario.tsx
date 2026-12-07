import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Btn, inputCls, PageHeader, Panel, Pill } from "@/components/app-shell";
import { formatBRL } from "@/lib/estoque";
import { useStore } from "@/lib/store";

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

function Page() {
  const { produtos, contagens, definirContagem, aplicarContagens } = useStore();
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  const contados = produtos.filter((p) => contagens[p.id] !== undefined);
  const divergentes = contados.filter((p) => contagens[p.id] !== p.estoque);
  const valorDiferenca = divergentes.reduce(
    (soma, p) => soma + Math.abs((contagens[p.id] ?? p.estoque) - p.estoque) * p.custo,
    0,
  );
  const acuracidade =
    contados.length > 0 ? ((contados.length - divergentes.length) / contados.length) * 100 : null;

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) => [p.sku, p.nome].some((c) => c.toLowerCase().includes(termo)));
  }, [busca, produtos]);

  const aplicar = () => {
    const n = aplicarContagens();
    setAviso(
      n > 0
        ? `${n} ajustes aplicados ao estoque e registrados no histórico.`
        : "Nada para ajustar.",
    );
  };

  return (
    <>
      <PageHeader
        title="Inventário"
        subtitle="Conte o item, informe a quantidade e aplique os ajustes de uma vez"
        actions={
          <>
            <Btn onClick={aplicar} disabled={divergentes.length === 0}>
              <Check className="size-4" />
              Aplicar {divergentes.length} ajuste{divergentes.length === 1 ? "" : "s"}
            </Btn>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-muted-foreground">Itens contados</p>
          <p className="mt-2 font-display text-3xl font-bold">
            {contados.length} / {produtos.length}
          </p>
          <div className="mt-3 h-2 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground"
              style={{
                width: `${produtos.length ? (contados.length / produtos.length) * 100 : 0}%`,
              }}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">Divergências</p>
          <p className="mt-2 font-display text-3xl font-bold text-destructive">
            {divergentes.length}
          </p>
          <p className="text-xs text-muted-foreground">{formatBRL(valorDiferenca)} em diferença</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">Acuracidade da contagem</p>
          <p className="mt-2 font-display text-3xl font-bold text-success">
            {acuracidade === null ? "—" : `${acuracidade.toFixed(1).replace(".", ",")}%`}
          </p>
          <p className="text-xs text-muted-foreground">Meta: 98%</p>
        </Panel>
      </div>

      {aviso && (
        <p className="mt-4 rounded-lg bg-success/10 px-4 py-2 text-sm text-success">{aviso}</p>
      )}

      <div className="mb-4 mt-4 flex flex-wrap items-center gap-2">
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por SKU ou nome"
          className={`${inputCls} max-w-md`}
        />
        {contados.length > 0 && (
          <button
            type="button"
            onClick={() => produtos.forEach((p) => definirContagem(p.id, null))}
            className="ml-auto text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Limpar contagem
          </button>
        )}
      </div>

      <Panel title="Contagem" className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["SKU", "Produto", "Sistema", "Contado", "Diferença", "Situação"].map((h) => (
                <th key={h} className="pb-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtrados.map((p) => {
              const contado = contagens[p.id];
              const d = contado === undefined ? null : contado - p.estoque;
              return (
                <tr key={p.id}>
                  <td className="py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="py-3 font-medium">{p.nome}</td>
                  <td className="py-3">{p.estoque}</td>
                  <td className="py-3">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      aria-label={`Quantidade contada de ${p.nome}`}
                      value={contado ?? ""}
                      onChange={(e) =>
                        definirContagem(
                          p.id,
                          e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                        )
                      }
                      className="w-24 rounded-md border bg-background px-2 py-1 text-sm"
                    />
                  </td>
                  <td
                    className={`py-3 font-display font-semibold ${d === null || d === 0 ? "text-muted-foreground" : d < 0 ? "text-destructive" : "text-warning"}`}
                  >
                    {d === null ? "—" : d > 0 ? `+${d}` : d}
                  </td>
                  <td className="py-3">
                    {d === null ? (
                      <Pill tone="muted">Não contado</Pill>
                    ) : d === 0 ? (
                      <Pill tone="ok">Conferido</Pill>
                    ) : (
                      <Pill tone="bad">Divergente</Pill>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
