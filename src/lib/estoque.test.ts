import { describe, expect, it } from "vitest";
import {
  alertasDe,
  aplicarMovimento,
  COLUNAS_PRODUTO,
  curvaABC,
  lerProdutosCSV,
  paraCSV,
  parseMoeda,
  situacao,
  type Movimento,
  type Produto,
} from "./estoque";

const base = (over: Partial<Produto>): Produto => ({
  id: "P1",
  sku: "P1",
  nome: "Item",
  categoria: "Cat",
  marca: "Marca",
  custo: 10,
  estoque: 50,
  min: 10,
  max: 100,
  ...over,
});

describe("parseMoeda", () => {
  it("converte o formato brasileiro", () => {
    expect(parseMoeda("R$ 189,90")).toBe(189.9);
    expect(parseMoeda("R$ 0,42")).toBe(0.42);
    expect(parseMoeda("")).toBe(0);
  });
});

describe("situacao", () => {
  it("marca falta, excesso e normal", () => {
    expect(situacao(base({ estoque: 5, min: 10 }))).toBe("falta");
    expect(situacao(base({ estoque: 150, max: 100 }))).toBe("excesso");
    expect(situacao(base({ estoque: 50 }))).toBe("normal");
  });
});

describe("curvaABC", () => {
  it("classifica pelo valor acumulado e o maior valor fica em A", () => {
    const itens = [
      base({ id: "grande", estoque: 1000, custo: 10 }), // 10.000
      base({ id: "medio", estoque: 100, custo: 10 }), // 1.000
      base({ id: "pequeno", estoque: 10, custo: 10 }), // 100
    ];
    const classes = curvaABC(itens);
    expect(classes["grande"]).toBe("A");
    expect(classes["pequeno"]).toBe("C");
  });

  it("não quebra com estoque zerado", () => {
    expect(curvaABC([base({ id: "x", estoque: 0 })])).toEqual({ x: "A" });
  });
});

describe("aplicarMovimento", () => {
  const produtos = [base({ id: "P1", estoque: 20 })];

  it("entrada soma ao estoque", () => {
    const r = aplicarMovimento(produtos, {
      tipo: "Entrada",
      produtoId: "P1",
      qtd: 5,
      origem: "NF",
    });
    expect(r.erro).toBeUndefined();
    expect(r.produtos[0]?.estoque).toBe(25);
  });

  it("saída desconta e recusa saldo insuficiente", () => {
    const ok = aplicarMovimento(produtos, {
      tipo: "Saída",
      produtoId: "P1",
      qtd: 8,
      origem: "Pedido",
    });
    expect(ok.produtos[0]?.estoque).toBe(12);

    const falha = aplicarMovimento(produtos, {
      tipo: "Saída",
      produtoId: "P1",
      qtd: 99,
      origem: "Pedido",
    });
    expect(falha.erro).toMatch(/insuficiente/);
    expect(falha.produtos[0]?.estoque).toBe(20);
  });

  it("recusa quantidade zero ou negativa", () => {
    const r = aplicarMovimento(produtos, {
      tipo: "Entrada",
      produtoId: "P1",
      qtd: 0,
      origem: "NF",
    });
    expect(r.erro).toBeDefined();
  });

  it("transferência não altera o total", () => {
    const r = aplicarMovimento(produtos, {
      tipo: "Transferência",
      produtoId: "P1",
      qtd: 5,
      origem: "A → B",
    });
    expect(r.produtos[0]?.estoque).toBe(20);
  });
});

describe("alertasDe", () => {
  const agora = new Date("2026-12-07T12:00:00Z");

  it("gera ruptura e baixo giro a partir dos dados", () => {
    const produtos = [
      base({ id: "falta", nome: "Parafuso", estoque: 5, min: 10 }),
      base({ id: "parado", nome: "Furadeira", estoque: 20 }),
    ];
    const movimentos: Movimento[] = [];
    const alertas = alertasDe(produtos, movimentos, agora);
    expect(
      alertas.some((a) => a.titulo === "Ruptura iminente" && a.detalhe.includes("Parafuso")),
    ).toBe(true);
    expect(alertas.some((a) => a.titulo === "Baixo giro" && a.detalhe.includes("Furadeira"))).toBe(
      true,
    );
  });

  it("não marca baixo giro quando houve saída recente", () => {
    const produtos = [base({ id: "ok", nome: "Cabo", estoque: 20 })];
    const movimentos: Movimento[] = [
      {
        id: "m",
        tipo: "Saída",
        produtoId: "ok",
        qtd: 1,
        origem: "x",
        data: "2026-12-05T10:00:00Z",
      },
    ];
    expect(alertasDe(produtos, movimentos, agora).some((a) => a.titulo === "Baixo giro")).toBe(
      false,
    );
  });
});

describe("CSV de produtos", () => {
  it("exporta e importa de volta sem perder campos", () => {
    const linhas = [["PRD-1", "Cabo 2,5mm", "Elétrica", "Sil", "189,9", 84, 40, 150]];
    const csv = paraCSV(COLUNAS_PRODUTO, linhas);
    const { produtos, erros } = lerProdutosCSV(csv);
    expect(erros).toEqual([]);
    expect(produtos).toEqual([
      {
        sku: "PRD-1",
        nome: "Cabo 2,5mm",
        categoria: "Elétrica",
        marca: "Sil",
        custo: 189.9,
        estoque: 84,
        min: 40,
        max: 150,
      },
    ]);
  });

  it("avisa sobre colunas faltando", () => {
    const { produtos, erros } = lerProdutosCSV("sku;nome\nP1;Item");
    expect(produtos).toEqual([]);
    expect(erros[0]).toMatch(/Colunas faltando/);
  });

  it("aponta linhas inválidas sem descartar as boas", () => {
    const csv = [
      "sku;nome;categoria;marca;custo;estoque;min;max",
      "P1;Bom;C;M;1;5;1;9",
      "P2;;C;M;1;5;1;9",
    ].join("\n");
    const { produtos, erros } = lerProdutosCSV(csv);
    expect(produtos).toHaveLength(1);
    expect(erros[0]).toMatch(/Linha 3/);
  });
});
