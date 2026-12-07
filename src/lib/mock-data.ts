import type { Tone } from "@/components/app-shell";

export const kpis = [
  { label: "Valor do estoque", value: "R$ 2,84 mi", delta: "+4,2%", up: true },
  { label: "Giro de estoque", value: "6,8x", delta: "+0,4", up: true },
  { label: "Cobertura média", value: "38 dias", delta: "-3 dias", up: false },
  { label: "Acuracidade", value: "97,6%", delta: "+1,1%", up: true },
];

export const movimento = [
  { mes: "Jul", entradas: 420, saidas: 380 },
  { mes: "Ago", entradas: 510, saidas: 450 },
  { mes: "Set", entradas: 470, saidas: 490 },
  { mes: "Out", entradas: 560, saidas: 520 },
  { mes: "Nov", entradas: 610, saidas: 580 },
  { mes: "Dez", entradas: 540, saidas: 600 },
];

export const curvaABC = [
  { name: "A", value: 72, itens: "1.263 itens" },
  { name: "B", value: 20, itens: "2.526 itens" },
  { name: "C", value: 8, itens: "4.631 itens" },
];

export const produtos: { sku: string; nome: string; categoria: string; marca: string; estoque: number; min: number; max: number; custo: string; abc: string; status: string; tone: Tone }[] = [
  { sku: "PRD-10234", nome: "Parafuso sextavado 8mm", categoria: "Fixação", marca: "Ciser", estoque: 120, min: 500, max: 3000, custo: "R$ 0,42", abc: "A", status: "Em falta", tone: "bad" },
  { sku: "PRD-10871", nome: "Cabo flexível 2,5mm 100m", categoria: "Elétrica", marca: "Sil", estoque: 84, min: 40, max: 150, custo: "R$ 189,90", abc: "A", status: "Normal", tone: "ok" },
  { sku: "PRD-11002", nome: "Tinta acrílica branca 18L", categoria: "Tintas", marca: "Suvinil", estoque: 36, min: 30, max: 80, custo: "R$ 312,00", abc: "B", status: "Repor", tone: "warn" },
  { sku: "PRD-11540", nome: "Luva nitrílica caixa c/100", categoria: "EPI", marca: "Supermax", estoque: 940, min: 100, max: 400, custo: "R$ 38,50", abc: "C", status: "Excesso", tone: "info" },
  { sku: "PRD-12011", nome: "Disjuntor bipolar 32A", categoria: "Elétrica", marca: "Schneider", estoque: 210, min: 60, max: 300, custo: "R$ 54,30", abc: "B", status: "Normal", tone: "ok" },
  { sku: "PRD-12388", nome: "Selante PU 400g", categoria: "Químicos", marca: "Tekbond", estoque: 18, min: 50, max: 200, custo: "R$ 21,70", abc: "C", status: "Vence em 12d", tone: "warn" },
  { sku: "PRD-12902", nome: "Furadeira de impacto 750W", categoria: "Ferramentas", marca: "Bosch", estoque: 22, min: 10, max: 40, custo: "R$ 389,00", abc: "A", status: "Baixo giro", tone: "muted" },
];

export const alertas: { titulo: string; detalhe: string; tone: Tone }[] = [
  { titulo: "Ruptura iminente", detalhe: "Parafuso sextavado 8mm — 120 un (mín. 500)", tone: "bad" },
  { titulo: "Vencimento próximo", detalhe: "Selante PU 400g — 18 un vencem em 12 dias", tone: "warn" },
  { titulo: "Excesso de estoque", detalhe: "Luva nitrílica — 235% acima do máximo", tone: "info" },
  { titulo: "Baixo giro", detalhe: "Furadeira 750W — sem saída há 64 dias", tone: "muted" },
];

export const movimentacoes: { id: string; tipo: string; tone: Tone; produto: string; qtd: string; origem: string; usuario: string; data: string }[] = [
  { id: "MOV-8821", tipo: "Entrada", tone: "ok", produto: "Cabo flexível 2,5mm", qtd: "+40", origem: "NF 45.221 · Sil Fios", usuario: "Carla M.", data: "07/12 09:14" },
  { id: "MOV-8820", tipo: "Saída", tone: "info", produto: "Disjuntor bipolar 32A", qtd: "-12", origem: "Pedido 7781", usuario: "João P.", data: "07/12 08:52" },
  { id: "MOV-8819", tipo: "Transferência", tone: "warn", produto: "Tinta acrílica 18L", qtd: "10", origem: "Central → Filial Norte", usuario: "Carla M.", data: "06/12 17:30" },
  { id: "MOV-8818", tipo: "Devolução", tone: "bad", produto: "Luva nitrílica c/100", qtd: "+5", origem: "Cliente Construmax", usuario: "Ana R.", data: "06/12 15:02" },
  { id: "MOV-8817", tipo: "Saída", tone: "info", produto: "Parafuso sextavado 8mm", qtd: "-380", origem: "Pedido 7779", usuario: "João P.", data: "06/12 11:41" },
];

export const pedidos: { id: string; fornecedor: string; itens: number; valor: string; etapa: string; tone: Tone; previsao: string }[] = [
  { id: "SOL-312", fornecedor: "—", itens: 6, valor: "R$ 4.820", etapa: "Solicitação", tone: "muted", previsao: "—" },
  { id: "COT-208", fornecedor: "3 fornecedores", itens: 12, valor: "R$ 18.340", etapa: "Cotação", tone: "warn", previsao: "—" },
  { id: "PC-1194", fornecedor: "Ciser Fixadores", itens: 4, valor: "R$ 9.100", etapa: "Aprovado", tone: "info", previsao: "12/12" },
  { id: "PC-1193", fornecedor: "Schneider Electric", itens: 9, valor: "R$ 27.650", etapa: "Em trânsito", tone: "info", previsao: "09/12" },
  { id: "PC-1190", fornecedor: "Suvinil", itens: 3, valor: "R$ 6.240", etapa: "Recebido", tone: "ok", previsao: "05/12" },
];

export const cotacao = [
  { fornecedor: "Ciser Fixadores", preco: "R$ 0,39", prazo: "5 dias", nota: 4.8, melhor: true },
  { fornecedor: "Fixa Brasil", preco: "R$ 0,41", prazo: "3 dias", nota: 4.5, melhor: false },
  { fornecedor: "Metalúrgica Sul", preco: "R$ 0,44", prazo: "7 dias", nota: 4.1, melhor: false },
];

export const previsao = [
  { sem: "S1", real: 820, previsto: 800 }, { sem: "S2", real: 870, previsto: 860 },
  { sem: "S3", real: 790, previsto: 840 }, { sem: "S4", real: 910, previsto: 880 },
  { sem: "S5", previsto: 940 }, { sem: "S6", previsto: 990 }, { sem: "S7", previsto: 1020 },
];
