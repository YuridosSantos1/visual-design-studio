import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Download, Filter, Pencil, Plus, ScanBarcode, Trash2, Upload, X } from "lucide-react";
import { Btn, inputCls, PageHeader, Panel, Pill } from "@/components/app-shell";
import {
  COLUNAS_PRODUTO,
  curvaABC,
  formatBRL,
  lerProdutosCSV,
  paraCSV,
  situacao,
  valorItem,
  type Produto,
} from "@/lib/estoque";
import { baixarArquivo } from "@/lib/download";
import { useStore } from "@/lib/store";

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

type Rascunho = {
  sku: string;
  nome: string;
  categoria: string;
  marca: string;
  custo: string;
  estoque: string;
  min: string;
  max: string;
};

const vazio: Rascunho = {
  sku: "",
  nome: "",
  categoria: "",
  marca: "",
  custo: "",
  estoque: "0",
  min: "0",
  max: "0",
};

const paraRascunho = (p: Produto): Rascunho => ({
  sku: p.sku,
  nome: p.nome,
  categoria: p.categoria,
  marca: p.marca,
  custo: String(p.custo).replace(".", ","),
  estoque: String(p.estoque),
  min: String(p.min),
  max: String(p.max),
});

const tone = { falta: "bad", excesso: "info", normal: "muted" } as const;
const rotulo = { falta: "Em falta", excesso: "Excesso", normal: "Normal" } as const;

function Page() {
  const { produtos, salvarProduto, removerProduto, importarProdutos } = useStore();
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<Produto | "novo" | null>(null);
  const [rascunho, setRascunho] = useState<Rascunho>(vazio);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const buscaRef = useRef<HTMLInputElement>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);

  const classes = useMemo(() => curvaABC(produtos), [produtos]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) =>
      [p.sku, p.nome, p.marca, p.categoria].some((c) => c.toLowerCase().includes(termo)),
    );
  }, [busca, produtos]);

  const abrirNovo = () => {
    setEditando("novo");
    setRascunho(vazio);
    setErro(null);
  };

  const abrirEdicao = (p: Produto) => {
    setEditando(p);
    setRascunho(paraRascunho(p));
    setErro(null);
  };

  const fecharForm = () => {
    setEditando(null);
    setErro(null);
  };

  const salvar = () => {
    const sku = rascunho.sku.trim();
    const custo = Number(rascunho.custo.replace(",", "."));
    const estoque = Number(rascunho.estoque);
    const min = Number(rascunho.min);
    const max = Number(rascunho.max);
    if (!sku || !rascunho.nome.trim()) return setErro("SKU e nome são obrigatórios.");
    if (editando === "novo" && produtos.some((p) => p.id === sku)) {
      return setErro(`Já existe um produto com o SKU ${sku}.`);
    }
    if ([custo, estoque, min, max].some((n) => !Number.isFinite(n) || n < 0)) {
      return setErro("Custo, estoque, mínimo e máximo precisam ser números válidos.");
    }
    if (min > max) return setErro("O estoque mínimo não pode ser maior que o máximo.");

    salvarProduto({
      id: editando === "novo" ? undefined : (editando as Produto).id,
      sku,
      nome: rascunho.nome.trim(),
      categoria: rascunho.categoria.trim() || "Sem categoria",
      marca: rascunho.marca.trim() || "Sem marca",
      custo,
      estoque,
      min,
      max,
    });
    setAviso(editando === "novo" ? `Produto ${sku} cadastrado.` : `Produto ${sku} atualizado.`);
    fecharForm();
  };

  const excluir = (p: Produto) => {
    if (!window.confirm(`Excluir ${p.nome} (${p.sku})? Essa ação não pode ser desfeita.`)) return;
    removerProduto(p.id);
    setAviso(`Produto ${p.sku} excluído.`);
  };

  const exportar = () => {
    const linhas = produtos.map((p) => [
      p.sku,
      p.nome,
      p.categoria,
      p.marca,
      String(p.custo).replace(".", ","),
      p.estoque,
      p.min,
      p.max,
    ]);
    baixarArquivo("produtos.csv", paraCSV(COLUNAS_PRODUTO, linhas));
  };

  const importar = async (arquivo: File) => {
    const { produtos: lista, erros } = lerProdutosCSV(await arquivo.text());
    if (erros.length) {
      setErro(erros.slice(0, 3).join(" "));
      return;
    }
    const total = importarProdutos(lista);
    setAviso(`${total} produtos importados.`);
  };

  const campo = (
    chave: keyof Rascunho,
    rotuloCampo: string,
    tipo: "text" | "number" = "text",
    extra?: { disabled?: boolean; step?: string },
  ) => (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{rotuloCampo}</span>
      <input
        type={tipo}
        inputMode={tipo === "number" ? "decimal" : undefined}
        step={extra?.step}
        disabled={extra?.disabled}
        value={rascunho[chave]}
        onChange={(e) => setRascunho({ ...rascunho, [chave]: e.target.value })}
        className={`${inputCls} disabled:opacity-60`}
      />
    </label>
  );

  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle={`${produtos.length} produtos cadastrados · dados salvos neste navegador`}
        actions={
          <>
            <Btn variant="outline" onClick={() => buscaRef.current?.focus()}>
              <ScanBarcode className="size-4" />
              Ler código
            </Btn>
            <Btn variant="outline" onClick={() => arquivoRef.current?.click()}>
              <Upload className="size-4" />
              Importar CSV
            </Btn>
            <Btn variant="outline" onClick={exportar}>
              <Download className="size-4" />
              Exportar CSV
            </Btn>
            <Btn onClick={abrirNovo}>
              <Plus className="size-4" />
              Novo produto
            </Btn>
            <input
              ref={arquivoRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importar(f);
                e.target.value = "";
              }}
            />
          </>
        }
      />

      {aviso && !editando && (
        <p className="mb-4 rounded-lg bg-success/10 px-4 py-2 text-sm text-success">{aviso}</p>
      )}

      {editando && (
        <Panel
          className="mb-4"
          title={editando === "novo" ? "Novo produto" : `Editar ${(editando as Produto).nome}`}
          action={
            <button
              onClick={fecharForm}
              aria-label="Fechar formulário"
              className="text-muted-foreground"
            >
              <X className="size-4" />
            </button>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {campo("sku", "SKU", "text", { disabled: editando !== "novo" })}
            {campo("nome", "Nome")}
            {campo("categoria", "Categoria")}
            {campo("marca", "Marca")}
            {campo("custo", "Custo unitário (R$)", "text")}
            {campo("estoque", "Estoque atual", "number", { step: "1" })}
            {campo("min", "Estoque mínimo", "number", { step: "1" })}
            {campo("max", "Estoque máximo", "number", { step: "1" })}
          </div>
          {erro && <p className="mt-3 text-sm text-destructive">{erro}</p>}
          <div className="mt-4 flex gap-2">
            <Btn onClick={salvar}>Salvar</Btn>
            <Btn variant="outline" onClick={fecharForm}>
              Cancelar
            </Btn>
          </div>
        </Panel>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-md">
          <Filter className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={buscaRef}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por SKU, nome, marca ou código lido"
            className={`${inputCls} pl-9`}
          />
        </div>
        <span className="ml-auto text-xs text-muted-foreground">
          {filtrados.length} de {produtos.length}
        </span>
      </div>

      <Panel className="overflow-x-auto p-0">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "SKU",
                "Produto",
                "Categoria",
                "Estoque",
                "Mín / Máx",
                "Custo",
                "Valor",
                "ABC",
                "Status",
                "",
              ].map((h, i) => (
                <th key={i} className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtrados.map((p) => {
              const s = situacao(p);
              const pct = p.max > 0 ? Math.min(100, (p.estoque / p.max) * 100) : 0;
              const barra =
                s === "falta" ? "bg-destructive" : s === "excesso" ? "bg-primary" : "bg-mono-2";
              return (
                <tr key={p.id} className="hover:bg-muted/40">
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
                        className={`h-full rounded-full ${barra}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {p.min} / {p.max}
                  </td>
                  <td className="px-5 py-3">{formatBRL(p.custo)}</td>
                  <td className="px-5 py-3 font-medium">{formatBRL(valorItem(p))}</td>
                  <td className="px-5 py-3">
                    <span className="grid size-7 place-items-center rounded-md bg-secondary font-display font-bold">
                      {classes[p.id]}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <Pill tone={tone[s]}>{rotulo[s]}</Pill>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => abrirEdicao(p)}
                        aria-label={`Editar ${p.nome}`}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        onClick={() => excluir(p)}
                        aria-label={`Excluir ${p.nome}`}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={10} className="px-5 py-10 text-center text-sm text-muted-foreground">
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
