import type { Tone } from "@/components/app-shell";

export type Produto = {
  id: string;
  sku: string;
  nome: string;
  categoria: string;
  marca: string;
  custo: number;
  estoque: number;
  min: number;
  max: number;
};

export type TipoMov = "Entrada" | "Saída" | "Devolução" | "Transferência" | "Ajuste";

export type Movimento = {
  id: string;
  tipo: TipoMov;
  produtoId: string;
  qtd: number;
  origem: string;
  data: string; // ISO
};

export type NovoMov = Pick<Movimento, "tipo" | "produtoId" | "qtd" | "origem">;

export const etapas = ["Solicitação", "Cotação", "Aprovado", "Em trânsito", "Recebido"] as const;
export type Etapa = (typeof etapas)[number];

export type Pedido = {
  id: string;
  fornecedor: string;
  itens: number;
  valor: number;
  etapa: Etapa;
  previsao: string;
};

export type Situacao = "falta" | "excesso" | "normal";

export const formatBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Converte "R$ 189,90" em 189.9 */
export function parseMoeda(texto: string): number {
  const limpo = texto
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const n = Number.parseFloat(limpo);
  return Number.isFinite(n) ? n : 0;
}

export const valorItem = (p: Produto) => p.estoque * p.custo;

export const valorTotal = (produtos: Produto[]) =>
  produtos.reduce((soma, p) => soma + valorItem(p), 0);

export function situacao(p: Produto): Situacao {
  if (p.estoque < p.min) return "falta";
  if (p.estoque > p.max) return "excesso";
  return "normal";
}

/** Curva ABC pelo valor do estoque: A até 80% do valor acumulado, B até 95%, C o restante. */
export function curvaABC(produtos: Produto[]): Record<string, "A" | "B" | "C"> {
  const total = valorTotal(produtos);
  const ordenados = [...produtos].sort((a, b) => valorItem(b) - valorItem(a));
  const classes: Record<string, "A" | "B" | "C"> = {};
  let acumulado = 0;
  for (const p of ordenados) {
    const antes = total > 0 ? acumulado / total : 0;
    classes[p.id] = antes < 0.8 ? "A" : antes < 0.95 ? "B" : "C";
    acumulado += valorItem(p);
  }
  return classes;
}

export function aplicarMovimento(
  produtos: Produto[],
  mov: NovoMov,
): { produtos: Produto[]; erro?: string } {
  if (!(mov.qtd > 0)) return { produtos, erro: "A quantidade precisa ser maior que zero." };
  const alvo = produtos.find((p) => p.id === mov.produtoId);
  if (!alvo) return { produtos, erro: "Produto não encontrado." };

  let delta = 0;
  if (mov.tipo === "Entrada" || mov.tipo === "Devolução") delta = mov.qtd;
  if (mov.tipo === "Saída") {
    if (mov.qtd > alvo.estoque) {
      return { produtos, erro: `Estoque insuficiente: ${alvo.estoque} un disponíveis.` };
    }
    delta = -mov.qtd;
  }
  // Transferência: depósitos não são modelados ainda, então o total do sistema não muda.
  return {
    produtos: produtos.map((p) => (p.id === alvo.id ? { ...p, estoque: p.estoque + delta } : p)),
  };
}

export type Alerta = {
  titulo: string;
  detalhe: string;
  tone: Tone;
  priority: "high" | "low";
};

const DIA = 24 * 60 * 60 * 1000;

export function alertasDe(
  produtos: Produto[],
  movimentos: Movimento[],
  agora: Date = new Date(),
): Alerta[] {
  const alertas: Alerta[] = [];
  for (const p of produtos) {
    const sit = situacao(p);
    if (sit === "falta") {
      alertas.push({
        titulo: "Ruptura iminente",
        detalhe: `${p.nome} — ${p.estoque} un (mín. ${p.min})`,
        tone: "bad",
        priority: "high",
      });
    }
    if (sit === "excesso") {
      const pct = Math.round(((p.estoque - p.max) / p.max) * 100);
      alertas.push({
        titulo: "Excesso de estoque",
        detalhe: `${p.nome} — ${pct}% acima do máximo`,
        tone: "info",
        priority: "high",
      });
    }
    const saidas = movimentos
      .filter((m) => m.produtoId === p.id && m.tipo === "Saída")
      .map((m) => new Date(m.data).getTime());
    const ultima = saidas.length ? Math.max(...saidas) : null;
    if (p.estoque > 0 && (ultima === null || agora.getTime() - ultima > 30 * DIA)) {
      const detalhe =
        ultima === null
          ? "sem saída registrada"
          : `sem saída há ${Math.floor((agora.getTime() - ultima) / DIA)} dias`;
      alertas.push({
        titulo: "Baixo giro",
        detalhe: `${p.nome} — ${detalhe}`,
        tone: "muted",
        priority: "low",
      });
    }
  }
  return alertas;
}

export function indicadores(produtos: Produto[]) {
  const classes = curvaABC(produtos);
  return {
    valor: valorTotal(produtos),
    itens: produtos.length,
    emFalta: produtos.filter((p) => situacao(p) === "falta").length,
    emExcesso: produtos.filter((p) => situacao(p) === "excesso").length,
    classeA: produtos.filter((p) => classes[p.id] === "A").length,
  };
}

/** Gera CSV com separador ";" (padrão do Excel em pt-BR) e BOM para acentos. */
export function paraCSV(cabecalho: string[], linhas: (string | number)[][]): string {
  const escapar = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const corpo = [cabecalho, ...linhas].map((l) => l.map(escapar).join(";")).join("\r\n");
  return `\ufeff${corpo}`;
}

export const COLUNAS_PRODUTO = [
  "sku",
  "nome",
  "categoria",
  "marca",
  "custo",
  "estoque",
  "min",
  "max",
];

/** Lê CSV de produtos exportado por esta aplicação ou no mesmo formato. Linhas inválidas viram erros. */
export function lerProdutosCSV(texto: string): {
  produtos: Omit<Produto, "id">[];
  erros: string[];
} {
  const linhas = texto
    .replace(/^\ufeff/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "");
  if (linhas.length < 2) return { produtos: [], erros: ["Arquivo sem linhas de produto."] };

  const primeira = linhas[0] ?? "";
  const sep = primeira.includes(";") ? ";" : ",";
  const cabecalho = primeira.split(sep).map((c) => c.trim().toLowerCase());
  const faltando = COLUNAS_PRODUTO.filter((c) => !cabecalho.includes(c));
  if (faltando.length) return { produtos: [], erros: [`Colunas faltando: ${faltando.join(", ")}`] };

  const produtos: Omit<Produto, "id">[] = [];
  const erros: string[] = [];
  linhas.slice(1).forEach((linha, i) => {
    const v = linha.split(sep).map((c) => c.trim());
    const campo = (nome: string) => v[cabecalho.indexOf(nome)] ?? "";
    const num = (nome: string) => Number(campo(nome).replace(",", "."));
    const sku = campo("sku");
    const custo = num("custo");
    const estoque = num("estoque");
    const min = num("min");
    const max = num("max");
    if (!sku || !campo("nome")) {
      erros.push(`Linha ${i + 2}: SKU e nome são obrigatórios.`);
      return;
    }
    if ([custo, estoque, min, max].some((n) => !Number.isFinite(n) || n < 0)) {
      erros.push(`Linha ${i + 2}: custo, estoque, mín. e máx. precisam ser números válidos.`);
      return;
    }
    produtos.push({
      sku,
      nome: campo("nome"),
      categoria: campo("categoria") || "Sem categoria",
      marca: campo("marca") || "Sem marca",
      custo,
      estoque,
      min,
      max,
    });
  });
  return { produtos, erros };
}
