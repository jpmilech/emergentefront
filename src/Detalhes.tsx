import type { ProdutoType } from "./utils/ProdutoType"
import { useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import { useClienteStore } from "./context/ClienteContext"
import { useForm } from "react-hook-form"
import { toast } from 'sonner'
import { Link } from "react-router-dom"

const apiUrl = import.meta.env.VITE_API_URL

type Inputs = {
  descricao: string
}

export default function Detalhes() {
  const params = useParams()
  const [produto, setProduto] = useState<ProdutoType>()
  const [carregando, setCarregando] = useState(true)
  const [enviandoProposta, setEnviandoProposta] = useState(false)
  const { cliente } = useClienteStore()

  const { register, handleSubmit, reset } = useForm<Inputs>()

  useEffect(() => {
    async function buscaDados() {
      try {
        setCarregando(true)
        const response = await fetch(`${apiUrl}/produtos/${params.produtoId}`)
        
        if (!response.ok) {
          throw new Error('Produto não encontrado')
        }
        
        const dados = await response.json()
        setProduto(dados)
      } catch (error) {
        console.error("Erro ao buscar produto:", error)
        toast.error("Erro ao carregar dados do produto")
      } finally {
        setCarregando(false)
      }
    }
    
    if (params.produtoId) {
      buscaDados()
    }
  }, [params.produtoId])

  async function enviaProposta(data: Inputs) {
    if (!cliente.id || !cliente.token) {
      toast.error("Você precisa estar logado para enviar uma proposta")
      return
    }

    if (enviandoProposta) {
      toast.info("Aguarde, sua proposta está sendo enviada...")
      return
    }

    setEnviandoProposta(true)

    try {
      const response = await fetch(`${apiUrl}/propostas`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cliente.token}`
        },
        method: "POST",
        body: JSON.stringify({
          clienteId: cliente.id,
          produtoId: Number(params.produtoId),
          descricao: data.descricao
        })
      })

      if (response.status == 201) {
        toast.success("Obrigado. Sua proposta foi enviada. Aguarde retorno")
        reset()
      } else {
        const erroData = await response.json()
        if (typeof erroData.erro === 'string') {
          toast.error(erroData.erro)
        } else if (erroData.erro && Array.isArray(erroData.erro)) {
          const mensagens = erroData.erro.map((e: any) => 
            typeof e === 'string' ? e : e.message || JSON.stringify(e)
          ).join(', ')
          toast.error(`Erro de validação: ${mensagens}`)
        } else {
          toast.error("Erro... Não foi possível enviar sua proposta")
        }
      }
    } catch (error) {
      console.error("Erro ao enviar proposta:", error)
      toast.error("Erro de conexão ao enviar proposta")
    } finally {
      setEnviandoProposta(false)
    }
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

  if (carregando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando detalhes do produto...</p>
        </div>
      </div>
    )
  }

  if (!produto) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Produto não encontrado</h2>
          <p className="text-gray-600 mb-4">O produto que você está procurando não existe ou foi removido.</p>
          <Link 
            to="/" 
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition duration-200"
          >
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <section className="flex flex-col mx-auto bg-white border border-gray-200 rounded-lg shadow md:flex-row md:max-w-5xl hover:bg-gray-50 transition duration-200">
        <img 
          className="object-cover w-full rounded-t-lg md:rounded-l-lg md:rounded-t-none md:w-1/2 h-96 md:h-auto" 
          src={produto.foto || '/placeholder-produto.jpg'} 
          alt={`${produto.nome}`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/600x400?text=Produto+Agro';
          }}
        />
        <div className="flex flex-col justify-between p-6 w-full">
          <div>
            <h5 className="mb-4 text-3xl font-bold tracking-tight text-gray-900">
              {produto.nome}
            </h5>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <span className="font-semibold text-gray-700">Categoria:</span>
                <span className="ml-2 text-gray-900">{produto.categorias.nome}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Estoque:</span>
                <span className="ml-2 text-gray-900">{produto.estoque} {getUnidadeTexto(produto.unidade)}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Unidade:</span>
                <span className="ml-2 text-gray-900">{getUnidadeTexto(produto.unidade)}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Preço:</span>
                <span className="ml-2 text-xl font-bold text-green-600">
                  R$ {Number(produto.preco).toLocaleString("pt-br", { minimumFractionDigits: 2 })} / {getUnidadeTexto(produto.unidade)}
                </span>
              </div>
            </div>

            {produto.descricao && (
              <div className="mb-6">
                <h6 className="font-semibold text-gray-700 mb-2">Descrição:</h6>
                <p className="text-gray-600 leading-relaxed">{produto.descricao}</p>
              </div>
            )}
          </div>

          {cliente.id && cliente.token ? (
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="text-xl font-bold text-green-900 mb-4">
                🙂 Olá {cliente.nome?.split(' ')[0]}, você pode fazer uma proposta para este produto!
              </h3>
              <form onSubmit={handleSubmit(enviaProposta)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Seus dados:
                  </label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-100 border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 cursor-not-allowed" 
                    value={`${cliente.nome} (${cliente.email})`} 
                    disabled 
                    readOnly 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sua proposta:
                  </label>
                  <textarea 
                    className="w-full p-3 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Descreva sua proposta, quantidade desejada, condições de pagamento, etc..."
                    rows={4}
                    required
                    disabled={enviandoProposta}
                    {...register("descricao", {
                      minLength: {
                        value: 10,
                        message: "A descrição deve ter pelo menos 10 caracteres"
                      }
                    })}
                  />
                </div>
                
                <button 
                  type="submit" 
                  disabled={enviandoProposta}
                  className={`w-full px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-200 font-medium ${
                    enviandoProposta 
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {enviandoProposta ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Enviando proposta...
                    </div>
                  ) : (
                    'Enviar Proposta'
                  )}
                </button>

                {enviandoProposta && (
                  <p className="text-sm text-green-600 text-center">
                    Aguarde, estamos processando sua proposta...
                  </p>
                )}
              </form>
            </div>
          ) : (
            <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200 text-center">
              <h3 className="text-xl font-bold text-amber-800 mb-2">
                😎 Gostou deste produto?
              </h3>
              <p className="text-amber-700 mb-4">
                Identifique-se no sistema e faça uma proposta!
              </p>
              <Link 
                to="/login" 
                className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition duration-200 font-medium"
              >
                Fazer Login
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}