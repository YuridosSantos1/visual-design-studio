import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Plus, Star } from "lucide-react";
import { Btn, inputCls, PageHeader, Panel, Pill, type Tone } from "@/components/app-shell";
import { cotacao } from "@/lib/mock-data";
import { etapas, formatBRL, type Etapa } from "@/lib/estoque";
import { useStore } from "@/lib/store";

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

const tonePorEtapa: Record<Etapa, Tone> = {
  Solicitação: "muted",
  Cotação: "warn",
  Aprovado: "muted",
  "Em trânsito": "info",
  Recebido: "ok",
};

function Page() {
  const { pedidos, criarPedido, avancarPedido } = useStore();
  const [aberto, setAberto] = useState(false);
  const [fornecedor, setFornecedor] = useState("");
  const [itens, setItens] = useState("");
  const [valor, setValor] = useState("");
  const [previsao, setPrevisao] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const salvar = () => {
    const n = Number(itens);
    const v = Number(valor.replace(",", "."));
    if (!Number.isInteger(n) || n <= 0) return setErro("Informe a quantidade de itens.");
    if (!Number.isFinite(v) || v < 0) return setErro("Informe um valor válido.");
    criarPedido({ fornecedor: fornecedor.trim(), itens: n, valor: v, previsao: previsao.trim() });
    setFornecedor("");
    setItens("");
    setValor("");
    setPrevisao("");
    setErro(null);
    setAberto(false);
  };

  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Do pedido de compra ao recebimento"
        actions={
          <Btn onClick={() => setAberto((v) => !v)}>
            <Plus className="size-4" />
            Nova solicitação
          </Btn>
        }
      />

      {aberto && (
        <Panel title="Nova solicitação" className="mb-4">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="block md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                Fornecedor
              </span>
              <input
                value={fornecedor}
                onChange={(e) => setFornecedor(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">Itens</span>
              <input
                type="number"
                min={1}
                value={itens}
                onChange={(e) => setItens(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                Valor (R$)
              </span>
              <input
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                Previsão de entrega
              </span>
              <input
                value={previsao}
                onChange={(e) => setPrevisao(e.target.value)}
                placeholder="ex.: 15/12"
                className={inputCls}
              />
            </label>
          </div>
          {erro && <p className="mt-3 text-sm text-destructive">{erro}</p>}
          <div className="mt-4">
            <Btn onClick={salvar}>Salvar solicitação</Btn>
          </div>
        </Panel>
      )}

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
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {["Nº", "Fornecedor", "Itens", "Valor", "Etapa", "Previsão", ""].map((h, i) => (
                  <th key={i} className="pb-3 font-medium">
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
                  <td className="py-3 font-display font-semibold">{formatBRL(p.valor)}</td>
                  <td className="py-3">
                    <Pill tone={tonePorEtapa[p.etapa]}>{p.etapa}</Pill>
                  </td>
                  <td className="py-3 text-muted-foreground">{p.previsao}</td>
                  <td className="py-3 text-right">
                    {p.etapa !== "Recebido" && (
                      <button
                        onClick={() => avancarPedido(p.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        Avançar
                        <ArrowRight className="size-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {pedidos.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    Nenhum pedido cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
        <Panel
          title="Comparação · COT-208"
          action={<span className="text-xs text-muted-foreground">exemplo</span>}
        >
          <p className="mb-3 text-xs text-muted-foreground">
            Cotações ainda não são cadastradas no sistema. Estes valores são de exemplo.
          </p>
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
