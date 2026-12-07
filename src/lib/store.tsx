import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { produtos as produtosSeed } from "@/lib/mock-data";
import {
  aplicarMovimento,
  etapas,
  parseMoeda,
  type Movimento,
  type NovoMov,
  type Pedido,
  type Produto,
} from "@/lib/estoque";

export type Estado = {
  produtos: Produto[];
  movimentos: Movimento[];
  pedidos: Pedido[];
  /** Contagem física por produto id, enquanto o inventário está aberto. */
  contagens: Record<string, number>;
};

type ProdutoForm = Omit<Produto, "id"> & { id?: string | undefined };
type PedidoForm = Omit<Pedido, "id" | "etapa" | "previsao"> & { previsao?: string };

export type Store = Estado & {
  registrarMovimento: (mov: NovoMov) => string | null;
  salvarProduto: (p: ProdutoForm) => void;
  removerProduto: (id: string) => void;
  importarProdutos: (lista: Omit<Produto, "id">[]) => number;
  definirContagem: (id: string, qtd: number | null) => void;
  aplicarContagens: () => number;
  criarPedido: (p: PedidoForm) => void;
  avancarPedido: (id: string) => void;
};

const STORAGE_KEY = "bt-stock-v2";

const diasAtras = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

function seed(): Estado {
  const produtos: Produto[] = produtosSeed.map((p) => ({
    id: p.sku,
    sku: p.sku,
    nome: p.nome,
    categoria: p.categoria,
    marca: p.marca,
    custo: parseMoeda(p.custo),
    estoque: p.estoque,
    min: p.min,
    max: p.max,
  }));
  const movimentos: Movimento[] = [
    {
      id: "MOV-8821",
      tipo: "Entrada",
      produtoId: "PRD-10871",
      qtd: 40,
      origem: "NF 45.221 · Sil Fios",
      data: diasAtras(0),
    },
    {
      id: "MOV-8820",
      tipo: "Saída",
      produtoId: "PRD-12011",
      qtd: 12,
      origem: "Pedido 7781",
      data: diasAtras(1),
    },
    {
      id: "MOV-8819",
      tipo: "Transferência",
      produtoId: "PRD-11002",
      qtd: 10,
      origem: "Central → Filial Norte",
      data: diasAtras(1),
    },
    {
      id: "MOV-8818",
      tipo: "Devolução",
      produtoId: "PRD-11540",
      qtd: 5,
      origem: "Cliente Construmax",
      data: diasAtras(2),
    },
    {
      id: "MOV-8817",
      tipo: "Saída",
      produtoId: "PRD-10234",
      qtd: 380,
      origem: "Pedido 7779",
      data: diasAtras(2),
    },
    {
      id: "MOV-8700",
      tipo: "Saída",
      produtoId: "PRD-12902",
      qtd: 2,
      origem: "Pedido 7702",
      data: diasAtras(64),
    },
  ];
  const pedidos: Pedido[] = [
    { id: "SOL-312", fornecedor: "—", itens: 6, valor: 4820, etapa: "Solicitação", previsao: "—" },
    {
      id: "COT-208",
      fornecedor: "3 fornecedores",
      itens: 12,
      valor: 18340,
      etapa: "Cotação",
      previsao: "—",
    },
    {
      id: "PC-1194",
      fornecedor: "Ciser Fixadores",
      itens: 4,
      valor: 9100,
      etapa: "Aprovado",
      previsao: "12/12",
    },
    {
      id: "PC-1193",
      fornecedor: "Schneider Electric",
      itens: 9,
      valor: 27650,
      etapa: "Em trânsito",
      previsao: "09/12",
    },
    {
      id: "PC-1190",
      fornecedor: "Suvinil",
      itens: 3,
      valor: 6240,
      etapa: "Recebido",
      previsao: "05/12",
    },
  ];
  return { produtos, movimentos, pedidos, contagens: {} };
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(seed);
  const [carregado, setCarregado] = useState(false);

  // Carrega do navegador depois da montagem para não quebrar a renderização do servidor.
  useEffect(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (salvo) setEstado(JSON.parse(salvo) as Estado);
    } catch {
      // Dados corrompidos: volta para o seed.
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (carregado) localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  }, [estado, carregado]);

  const registrarMovimento: Store["registrarMovimento"] = (mov) => {
    const r = aplicarMovimento(estado.produtos, mov);
    if (r.erro) return r.erro;
    const novo: Movimento = {
      id: `MOV-${Date.now().toString(36).toUpperCase()}`,
      ...mov,
      data: new Date().toISOString(),
    };
    setEstado({ ...estado, produtos: r.produtos, movimentos: [novo, ...estado.movimentos] });
    return null;
  };

  const salvarProduto: Store["salvarProduto"] = (p) => {
    const id = p.id ?? p.sku;
    const existe = estado.produtos.some((x) => x.id === id);
    const produtos = existe
      ? estado.produtos.map((x) => (x.id === id ? { ...p, id } : x))
      : [...estado.produtos, { ...p, id }];
    setEstado({ ...estado, produtos });
  };

  const removerProduto: Store["removerProduto"] = (id) => {
    const contagens = { ...estado.contagens };
    delete contagens[id];
    setEstado({ ...estado, produtos: estado.produtos.filter((p) => p.id !== id), contagens });
  };

  const importarProdutos: Store["importarProdutos"] = (lista) => {
    const produtos = [...estado.produtos];
    for (const item of lista) {
      const idx = produtos.findIndex((p) => p.id === item.sku);
      const novo = { ...item, id: item.sku };
      if (idx >= 0) produtos[idx] = novo;
      else produtos.push(novo);
    }
    setEstado({ ...estado, produtos });
    return lista.length;
  };

  const definirContagem: Store["definirContagem"] = (id, qtd) => {
    const contagens = { ...estado.contagens };
    if (qtd === null || !Number.isFinite(qtd)) delete contagens[id];
    else contagens[id] = qtd;
    setEstado({ ...estado, contagens });
  };

  const aplicarContagens: Store["aplicarContagens"] = () => {
    let ajustes = 0;
    let produtos = estado.produtos;
    const novos: Movimento[] = [];
    for (const p of estado.produtos) {
      const contado = estado.contagens[p.id];
      if (contado === undefined || contado === p.estoque) continue;
      const diff = contado - p.estoque;
      produtos = produtos.map((x) => (x.id === p.id ? { ...x, estoque: contado } : x));
      novos.push({
        id: `AJU-${Date.now().toString(36).toUpperCase()}-${ajustes}`,
        tipo: "Ajuste",
        produtoId: p.id,
        qtd: Math.abs(diff),
        origem: `Inventário · ${diff > 0 ? "sobra" : "falta"} de ${Math.abs(diff)} un`,
        data: new Date().toISOString(),
      });
      ajustes++;
    }
    setEstado({
      ...estado,
      produtos,
      movimentos: [...novos, ...estado.movimentos],
      contagens: {},
    });
    return ajustes;
  };

  const criarPedido: Store["criarPedido"] = (p) => {
    const numero = estado.pedidos.length + 1;
    const pedido: Pedido = {
      id: `SOL-${String(300 + numero).padStart(3, "0")}`,
      fornecedor: p.fornecedor || "—",
      itens: p.itens,
      valor: p.valor,
      etapa: "Solicitação",
      previsao: p.previsao || "—",
    };
    setEstado({ ...estado, pedidos: [pedido, ...estado.pedidos] });
  };

  const avancarPedido: Store["avancarPedido"] = (id) => {
    const ordem = etapas;
    const pedidos = estado.pedidos.map((p) => {
      if (p.id !== id) return p;
      const i = ordem.indexOf(p.etapa);
      const proxima = ordem[i + 1];
      return proxima ? { ...p, etapa: proxima } : p;
    });
    setEstado({ ...estado, pedidos });
  };

  const value: Store = {
    ...estado,
    registrarMovimento,
    salvarProduto,
    removerProduto,
    importarProdutos,
    definirContagem,
    aplicarContagens,
    criarPedido,
    avancarPedido,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore precisa estar dentro de StoreProvider");
  return ctx;
}
