import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Btn, PageHeader, Panel } from "@/components/app-shell";
import { ModernTooltip } from "@/components/modern-tooltip";
import { getMovimentoMensal, movimentoAnual } from "@/lib/mock-data";
import { curvaABC, paraCSV, situacao, valorItem, formatBRL } from "@/lib/estoque";
import { baixarArquivo } from "@/lib/download";
import { useStore } from "@/lib/store";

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

const hoje = () => new Date().toISOString().slice(0, 10);

function Page() {
  const { produtos, movimentos } = useStore();
  const [periodo, setPeriodo] = useState<(typeof periodos)[number]>("Anual");
  const data = periodo === "Anual" ? movimentoAnual : getMovimentoMensal("Dez");

  const posicaoEstoque = () => {
    const classes = curvaABC(produtos);
    const linhas = produtos.map((p) => [
      p.sku,
      p.nome,
      p.categoria,
      p.marca,
      p.estoque,
      p.min,
      p.max,
      formatBRL(p.custo),
      formatBRL(valorItem(p)),
      classes[p.id] ?? "-",
      situacao(p),
    ]);
    baixarArquivo(
      `posicao-estoque-${hoje()}.csv`,
      paraCSV(
        [
          "SKU",
          "Produto",
          "Categoria",
          "Marca",
          "Estoque",
          "Mínimo",
          "Máximo",
          "Custo",
          "Valor",
          "ABC",
          "Situação",
        ],
        linhas,
      ),
    );
  };

  const curvaCSV = () => {
    const classes = curvaABC(produtos);
    const linhas = [...produtos]
      .sort((a, b) => valorItem(b) - valorItem(a))
      .map((p) => [classes[p.id] ?? "-", p.sku, p.nome, formatBRL(valorItem(p))]);
    baixarArquivo(
      `curva-abc-${hoje()}.csv`,
      paraCSV(["Classe", "SKU", "Produto", "Valor"], linhas),
    );
  };

  const movimentosCSV = () => {
    const nome = (id: string) => produtos.find((p) => p.id === id)?.nome ?? "Produto removido";
    const linhas = movimentos.map((m) => [
      m.id,
      new Date(m.data).toLocaleString("pt-BR"),
      m.tipo,
      nome(m.produtoId),
      m.qtd,
      m.origem,
    ]);
    baixarArquivo(
      `movimentacoes-${hoje()}.csv`,
      paraCSV(["Código", "Data", "Tipo", "Produto", "Quantidade", "Origem / destino"], linhas),
    );
  };

  const relatorios: { nome: string; acao?: () => void }[] = [
    { nome: "Posição de estoque", acao: posicaoEstoque },
    { nome: "Curva ABC", acao: curvaCSV },
    { nome: "Movimentações", acao: movimentosCSV },
    { nome: "Giro e cobertura" },
    { nome: "Rupturas e perdas" },
    { nome: "Custo médio" },
    { nome: "Histórico de fornecedores" },
  ];

  return (
    <>
      <PageHeader
        title="Relatórios"
        subtitle="Exporte os dados atuais do estoque"
        actions={
          <>
            <Btn variant="outline" onClick={posicaoEstoque}>
              <FileSpreadsheet className="size-4" />
              Excel / CSV
            </Btn>
            <Btn onClick={() => window.print()}>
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
          subtitle="Dados de exemplo · clique no gráfico para alternar entre mensal e anual"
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
              <li key={r.nome} className="flex items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium">{r.nome}</span>
                {r.acao ? (
                  <button
                    type="button"
                    onClick={r.acao}
                    className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Exportar CSV
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">Em breve</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Para PDF, use o botão PDF no topo: ele abre a impressão do navegador, onde você escolhe
            “Salvar como PDF”.
          </p>
        </Panel>
      </div>
    </>
  );
}
