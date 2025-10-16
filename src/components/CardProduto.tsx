import { Link } from "react-router-dom"
import type { ProdutoType } from "../utils/ProdutoType"

export function CardProduto({data}: {data: ProdutoType}) {
  
  const getCategoriaNome = () => {
    if (!data.categorias) {
      return "Categoria não disponível";
    }
    return data.categorias.nome;
  };

  const getUnidadeTexto = () => {
    switch(data.unidade) {
      case 'KG': return 'kg';
      case 'LITRO': return 'litro';
      case 'SACA': return 'saca';
      case 'TONELADA': return 'tonelada';
      case 'UNIDADE': return 'unidade';
      default: return data.unidade.toLowerCase();
    }
  }

  return (
    <div className="max-w-sm bg-white border border-green-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 hover:border-green-400">
      <img 
        className="rounded-t-lg w-full h-48 object-cover" 
        src={data.foto || '/placeholder-produto.jpg'} 
        alt={`${data.nome}`}
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Produto+Agro';
        }}
      />
      <div className="p-5">
        <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full mb-2 inline-block">
          {getCategoriaNome()}
        </span>
        <h5 className="mb-2 text-xl font-bold tracking-tight text-gray-900">
          {data.nome}
        </h5>
        <p className="mb-3 font-extrabold text-green-700 text-lg">
          R$ {Number(data.preco).toLocaleString("pt-br", {
            minimumFractionDigits: 2
          })} / {getUnidadeTexto()}
        </p>
        <p className="mb-3 text-sm text-gray-600">
          Estoque: {data.estoque} {getUnidadeTexto()}
        </p>
        <Link 
          to={`/detalhes/${data.id}`} 
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-green-300 transition-colors duration-200"
        >
          Ver Detalhes
          <svg className="rtl:rotate-180 w-3.5 h-3.5 ms-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 5h12m0 0L9 1m4 4L9 9" />
          </svg>
        </Link>
      </div>
    </div>
  )
}