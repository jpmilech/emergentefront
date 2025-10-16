import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { ProdutoType } from "../utils/ProdutoType.ts";
import type { CategoriaType } from "../utils/CategoriaType.ts";

const apiUrl = import.meta.env.VITE_API_URL;

type Inputs = {
  nome: string;
  descricao: string;
  preco: number;
  estoque: number;
  foto: string;
  unidade: string;
  destaque: boolean;
  categoriaId: number;
};

export default function AdminProdutos() {
  const [produtos, setProdutos] = useState<ProdutoType[]>([]);
  const [categorias, setCategorias] = useState<CategoriaType[]>([]);
  const [editando, setEditando] = useState<ProdutoType | null>(null);
  
  const { register, handleSubmit, reset, setValue } = useForm<Inputs>();

  useEffect(() => {
    carregarProdutos();
    carregarCategorias();
  }, []);

  async function carregarProdutos() {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await fetch(`${apiUrl}/produtos`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const dados = await response.json();
        setProdutos(dados);
      } else {
        toast.error("Erro ao carregar produtos");
      }
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      toast.error("Erro ao carregar produtos");
    }
  }

  async function carregarCategorias() {
    try {
      const response = await fetch(`${apiUrl}/categorias`);
      const dados = await response.json();
      setCategorias(dados);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
      toast.error("Erro ao carregar categorias");
    }
  }

  async function onSubmit(data: Inputs) {
    try {
      const token = localStorage.getItem("adminToken");
      
      if (editando) {
        const response = await fetch(`${apiUrl}/produtos/${editando.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });

        if (response.ok) {
          toast.success("Produto atualizado com sucesso!");
          carregarProdutos();
          resetForm();
        } else {
          toast.error("Erro ao atualizar produto");
        }
      } else {
        const response = await fetch(`${apiUrl}/produtos`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });

        if (response.status === 201) {
          toast.success("Produto cadastrado com sucesso!");
          carregarProdutos();
          resetForm();
        } else {
          const erro = await response.json();
          toast.error(erro.erro || "Erro ao cadastrar produto");
        }
      }
    } catch (error) {
      console.error("Erro ao processar solicitação:", error);
      toast.error("Erro ao processar solicitação");
    }
  }

  function editarProduto(produto: ProdutoType) {
    setEditando(produto);
    setValue("nome", produto.nome);
    setValue("descricao", produto.descricao || "");
    setValue("preco", Number(produto.preco));
    setValue("estoque", produto.estoque);
    setValue("foto", produto.foto || "");
    setValue("unidade", produto.unidade);
    setValue("destaque", produto.destaque);
    setValue("categoriaId", produto.categoriaId);
  }

  async function excluirProduto(id: number) {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;

    try {
      const token = localStorage.getItem("adminToken");
      const response = await fetch(`${apiUrl}/produtos/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success("Produto excluído com sucesso!");
        carregarProdutos();
      } else {
        const erro = await response.json();
        toast.error(erro.erro || "Erro ao excluir produto");
      }
    } catch (error) {
      console.error("Erro ao excluir produto:", error);
      toast.error("Erro ao excluir produto");
    }
  }

  function resetForm() {
    reset();
    setEditando(null);
  }

  function getCategoriaNome(produto: ProdutoType): string {
    if (!produto.categorias) {
      const categoriaEncontrada = categorias.find(c => c.id === produto.categoriaId);
      return categoriaEncontrada ? categoriaEncontrada.nome : "Categoria não encontrada";
    }
    return produto.categorias.nome;
  }

  function getUnidadeTexto(unidade: string): string {
    switch(unidade) {
      case 'KG': return 'kg';
      case 'LITRO': return 'litro';
      case 'SACA': return 'saca';
      case 'TONELADA': return 'tonelada';
      case 'UNIDADE': return 'unidade';
      default: return unidade.toLowerCase();
    }
  }

  return (
    <div className="container mt-24">
      <h2 className="text-3xl mb-4 font-bold text-gray-900">Cadastro de Produtos Agro</h2>
      
      {/* Formulário */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-green-200">
        <h3 className="text-xl font-bold mb-4 text-gray-800">
          {editando ? "Editar Produto" : "Novo Produto"}
        </h3>
        
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-gray-700">Nome do Produto</label>
            <input
              type="text"
              {...register("nome", { required: true })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Ex: Arroz Integral, Carne Bovina, etc."
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2 text-gray-700">Descrição</label>
            <textarea
              {...register("descricao")}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={3}
              placeholder="Descrição detalhada do produto..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Preço R$</label>
            <input
              type="number"
              step="0.01"
              {...register("preco", { 
                required: true, 
                valueAsNumber: true,
                min: 0
              })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Estoque</label>
            <input
              type="number"
              {...register("estoque", { 
                required: true, 
                valueAsNumber: true,
                min: 0
              })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Unidade</label>
            <select
              {...register("unidade", { required: true })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="KG">Quilograma (kg)</option>
              <option value="LITRO">Litro</option>
              <option value="SACA">Saca</option>
              <option value="TONELADA">Tonelada</option>
              <option value="UNIDADE">Unidade</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">Categoria</label>
            <select
              {...register("categoriaId", { 
                required: true, 
                valueAsNumber: true 
              })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Selecione uma categoria</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">URL da Foto</label>
            <input
              type="url"
              {...register("foto")}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="https://exemplo.com/foto.jpg"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register("destaque")}
              className="mr-2 w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-2"
            />
            <label className="text-sm font-medium text-gray-700">Produto em destaque</label>
          </div>

          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-200 font-medium"
            >
              {editando ? "Atualizar Produto" : "Cadastrar Produto"}
            </button>
            
            {editando && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition duration-200 font-medium"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Lista de Produtos */}
      <div className="bg-white rounded-lg shadow-md border border-green-200">
        <h3 className="text-xl font-bold p-4 border-b text-gray-800">Produtos Cadastrados</h3>
        
        {produtos.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Nenhum produto cadastrado ainda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-green-50">
                <tr>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Foto</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Produto</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Categoria</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Preço</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Estoque</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {produtos.map((produto) => (
                  <tr key={produto.id} className="hover:bg-green-50 transition-colors">
                    <td className="p-3">
                      <img
                        src={produto.foto || '/placeholder-produto.jpg'}
                        alt={produto.nome}
                        className="w-16 h-16 object-cover rounded-lg border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80?text=Produto';
                        }}
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-gray-900">{produto.nome}</div>
                      {produto.descricao && (
                        <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {produto.descricao}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {getCategoriaNome(produto)}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-gray-900">
                      R$ {Number(produto.preco).toLocaleString("pt-br", {
                        minimumFractionDigits: 2
                      })} / {getUnidadeTexto(produto.unidade)}
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        produto.estoque > 10 
                          ? 'bg-green-100 text-green-800' 
                          : produto.estoque > 0 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                      }`}>
                        {produto.estoque} {getUnidadeTexto(produto.unidade)}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editarProduto(produto)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-1 transition duration-200"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => excluirProduto(produto.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition duration-200"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}