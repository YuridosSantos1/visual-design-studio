import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Repeat, Undo2 } from "lucide-react";
import { Btn, inputCls, PageHeader, Panel, Pill, type Tone } from "@/components/app-shell";
import type { TipoMov } from "@/lib/estoque";
import { useStore } from "@/lib/store";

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

const acoes: {
  tipo: Exclude<TipoMov, "Ajuste">;
  desc: string;
  icon: typeof Undo2;
  origemLabel: string;
}[] = [
  {
    tipo: "Entrada",
    desc: "Recebimento de NF",
    icon: ArrowDownToLine,
    origemLabel: "Origem (NF ou fornecedor)",
  },
  {
    tipo: "Saída",
    desc: "Venda ou consumo",
    icon: ArrowUpFromLine,
    origemLabel: "Destino (pedido ou setor)",
  },
  { tipo: "Devolução", desc: "Cliente ou fornecedor", icon: Undo2, origemLabel: "Quem devolveu" },
  {
    tipo: "Transferência",
    desc: "Entre filiais e depósitos",
    icon: Repeat,
    origemLabel: "Origem → destino",
  },
];

const tones: Record<TipoMov, Tone> = {
  Entrada: "ok",
  Saída: "muted",
  Devolução: "warn",
  Transferência: "info",
  Ajuste: "muted",
};

function Page() {
  const { produtos, movimentos, registrarMovimento } = useStore();
  const [tipo, setTipo] = useState<Exclude<TipoMov, "Ajuste">>("Entrada");
  const [produtoId, setProdutoId] = useState("");
  const [qtd, setQtd] = useState("");
  const [origem, setOrigem] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const nomeDo = (id: string) => produtos.find((p) => p.id === id)?.nome ?? "Produto removido";
  const acaoAtual = acoes.find((a) => a.tipo === tipo)!;

  const registrar = () => {
    setErro(null);
    setAviso(null);
    if (!produtoId) return setErro("Escolha um produto.");
    if (!origem.trim()) return setErro("Preencha a origem ou o destino.");
    const n = Number(qtd);
    const erroRegistro = registrarMovimento({
      tipo,
      produtoId,
      qtd: n,
      origem: origem.trim(),
    });
    if (erroRegistro) return setErro(erroRegistro);
    setAviso(`${tipo} de ${n} un registrada.`);
    setQtd("");
    setOrigem("");
  };

  return (
    <>
      <PageHeader title="Movimentações" subtitle="Histórico completo com rastreio por usuário" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {acoes.map(({ tipo: t, desc, icon: Icon }) => (
          <button
            key={t}
            type="button"
            onClick={() => setTipo(t)}
            aria-pressed={tipo === t}
            className={`group rounded-xl border bg-card p-5 text-left shadow-card transition-colors hover:border-foreground/35 ${tipo === t ? "border-foreground" : "border-border/90"}`}
          >
            <div className="grid size-10 place-items-center rounded-lg bg-muted text-foreground">
              <Icon className="size-5" />
            </div>
            <p className="mt-4 font-display font-semibold">Nova {t.toLowerCase()}</p>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </button>
        ))}
      </div>

      <Panel title={`Registrar ${tipo.toLowerCase()}`} className="mt-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="block md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">Produto</span>
            <select
              value={produtoId}
              onChange={(e) => setProdutoId(e.target.value)}
              className={inputCls}
            >
              <option value="">Selecione…</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} · {p.nome} (estoque: {p.estoque})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">Quantidade</span>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={qtd}
              onChange={(e) => setQtd(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {acaoAtual.origemLabel}
            </span>
            <input
              value={origem}
              onChange={(e) => setOrigem(e.target.value)}
              className={inputCls}
            />
          </label>
        </div>
        {tipo === "Transferência" && (
          <p className="mt-3 text-xs text-muted-foreground">
            Depósitos ainda não são separados: a transferência é registrada no histórico, mas o
            estoque total não muda.
          </p>
        )}
        {erro && <p className="mt-3 text-sm text-destructive">{erro}</p>}
        {aviso && <p className="mt-3 text-sm text-success">{aviso}</p>}
        <div className="mt-4">
          <Btn onClick={registrar}>Registrar {tipo.toLowerCase()}</Btn>
        </div>
      </Panel>

      <Panel title="Últimas movimentações" className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Código", "Tipo", "Produto", "Qtd.", "Origem / destino", "Data"].map((h) => (
                <th key={h} className="pb-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {movimentos.slice(0, 50).map((m) => {
              const sinal =
                m.tipo === "Entrada" || m.tipo === "Devolução"
                  ? "+"
                  : m.tipo === "Saída"
                    ? "−"
                    : "";
              return (
                <tr key={m.id}>
                  <td className="py-3 font-mono text-xs text-muted-foreground">{m.id}</td>
                  <td className="py-3">
                    <Pill tone={tones[m.tipo]}>{m.tipo}</Pill>
                  </td>
                  <td className="py-3 font-medium">{nomeDo(m.produtoId)}</td>
                  <td className="py-3 font-display font-semibold">
                    {sinal}
                    {m.qtd}
                  </td>
                  <td className="py-3 text-muted-foreground">{m.origem}</td>
                  <td className="py-3 text-muted-foreground">
                    {new Date(m.data).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              );
            })}
            {movimentos.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhuma movimentação registrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
