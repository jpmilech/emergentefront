import { CardProduto } from "./components/CardProduto.tsx";
import { InputPesquisa } from "./components/InputPesquisa";
import type { ProdutoType } from "./utils/ProdutoType";
import { useEffect, useState } from "react";


const apiUrl = import.meta.env.VITE_API_URL;

export default function App() {
  const [produtos, setProdutos] = useState<ProdutoType[]>([]);

  useEffect(() => {
    async function buscaDados() {
      try {
        const response = await fetch(`${apiUrl}/produtos/destaque/destaques`);
        const dados = await response.json();

        const lista = Array.isArray(dados)
          ? dados
          : Array.isArray(dados.produtos)
          ? dados.produtos
          : Array.isArray(dados.data)
          ? dados.data
          : [];

        setProdutos(lista);
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        setProdutos([]);
      }
    }

    buscaDados();
  }, []);

  const listaProdutos = Array.isArray(produtos)
    ? produtos.map((produto) => <CardProduto data={produto} key={produto.id} />)
    : null;

  return (
    <>
      <div className="bg-green-50 py-8 mb-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 md:text-5xl lg:text-6xl mb-4">
            Bem-vindo ao{" "}
            <span className="text-green-600">ConnectAgro</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Sua plataforma para compra e venda de produtos agrícolas de qualidade
          </p>
        </div>
      </div>

      <InputPesquisa setProdutos={setProdutos} />
      
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="mb-6 text-3xl font-bold text-gray-900">
          Produtos em{" "}
          <span className="text-green-600">Destaque</span>
        </h2>

        {produtos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Nenhum produto encontrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listaProdutos}
          </div>
        )}
      </div>
    </>
  );
}