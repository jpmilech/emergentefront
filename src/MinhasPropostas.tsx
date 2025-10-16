import { useEffect, useState } from "react";
import { useClienteStore } from "./context/ClienteContext";
import type { PropostaType } from "./utils/PropostaType";
import { toast } from "sonner";

const apiUrl = import.meta.env.VITE_API_URL

// Tipo seguro para proposta com dados opcionais
type PropostaSeguraType = Omit<PropostaType, 'produto'> & {
  produto: {
    id: number;
    nome: string;
    preco: number;
    foto: string;
    categorias: {
      id: number;
      nome: string;
    };
    unidade: string;
  };
};

export default function MinhasPropostas() {
    const [propostas, setPropostas] = useState<PropostaSeguraType[]>([])
    const { cliente } = useClienteStore()

    useEffect(() => {
        async function buscaDados() {
            if (!cliente.id || !cliente.token) {
                console.log("Cliente não autenticado");
                return;
            }

            try {
                const response = await fetch(`${apiUrl}/propostas/minhas-propostas`, {
                    headers: {
                        "Authorization": `Bearer ${cliente.token}`
                    }
                })

                if (response.ok) {
                    const dados = await response.json()
                    setPropostas(dados.propostas || dados)
                } else {
                    console.error("Erro ao buscar propostas:", response.status);
                    if (response.status === 401) {
                        toast.error("Sessão expirada. Faça login novamente.");
                    } else {
                        toast.error("Erro ao carregar suas propostas.");
                    }
                }
            } catch (error) {
                console.error("Erro ao buscar propostas:", error);
                toast.error("Erro de conexão ao carregar propostas.");
            }
        }

        if (cliente.id && cliente.token) {
            buscaDados()
        }
    }, [cliente])

    // Função para obter texto da unidade
    const getUnidadeTexto = (unidade: string): string => {
        switch(unidade) {
            case 'KG': return 'kg';
            case 'LITRO': return 'litro';
            case 'SACA': return 'saca';
            case 'TONELADA': return 'tonelada';
            case 'UNIDADE': return 'unidade';
            default: return unidade.toLowerCase();
        }
    }

    // Função segura para obter preço
    const getPreco = (proposta: PropostaSeguraType): string => {
        return Number(proposta.produto.preco).toLocaleString("pt-br", { 
            minimumFractionDigits: 2 
        });
    }

    // para retornar apenas a data do campo no banco de dados
    function dataDMA(data: string) {
        try {
            const dataObj = new Date(data);
            return dataObj.toLocaleDateString('pt-BR');
        } catch {
            const ano = data.substring(0, 4)
            const mes = data.substring(5, 7)
            const dia = data.substring(8, 10)
            return dia + "/" + mes + "/" + ano
        }
    }

    const propostasTable = propostas.map(proposta => (
        <tr key={proposta.id} className="bg-white border-b hover:bg-gray-50 transition-colors">
            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                <p><b className="text-lg">{proposta.produto.nome}</b></p>
                <p className='mt-2 text-sm text-gray-600'>
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {proposta.produto.categorias.nome}
                    </span>
                </p>
                <p className='mt-2 text-sm text-gray-600'>
                    Preço: <span className="font-semibold text-green-700">R$ {getPreco(proposta)}</span> / {getUnidadeTexto(proposta.produto.unidade)}
                </p>
            </th>
            <td className="px-6 py-4">
                <img 
                    src={proposta.produto.foto || '/placeholder-produto.jpg'} 
                    className="w-20 h-16 object-cover rounded-lg border" 
                    alt={`Foto do produto ${proposta.produto.nome}`}
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x60?text=Produto';
                    }}
                />
            </td>
            <td className="px-6 py-4">
                <p><b className="text-gray-900">{proposta.descricao}</b></p>
                <p className="text-sm text-gray-500 mt-1">
                    <i>Enviado em: {dataDMA(proposta.createdAt)}</i>
                </p>
            </td>
            <td className="px-6 py-4">
                {proposta.resposta ? (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                        <p className="text-green-800 font-medium">{proposta.resposta}</p>
                        <p className="text-sm text-green-600 mt-1">
                            <i>Respondido em: {dataDMA(proposta.updatedAt as string)}</i>
                        </p>
                        {proposta.adminId && (
                            <p className="text-xs text-green-500 mt-1">
                                Respondido por administrador
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200 text-center">
                        <span className="text-yellow-700 italic">⏳ Aguardando resposta...</span>
                    </div>
                )}
            </td>
        </tr>
    ))

    const propostasRespondidas = propostas.filter(p => p.resposta).length
    const propostasPendentes = propostas.filter(p => !p.resposta).length

    return (
        <section className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="mb-6 text-3xl font-extrabold leading-none tracking-tight text-gray-900 md:text-4xl lg:text-5xl">
                Minhas <span className="underline underline-offset-3 decoration-8 decoration-green-600">Propostas</span>
            </h1>

            {!cliente.id || !cliente.token ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                    <h2 className="mb-4 text-2xl font-bold text-gray-900">
                        Você precisa estar logado para ver suas propostas 🙄
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Faça login para acessar suas propostas enviadas.
                    </p>
                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 max-w-md mx-auto">
                        <p className="text-amber-700">
                            Acesse sua conta para visualizar o histórico de propostas.
                        </p>
                    </div>
                </div>
            ) : propostas.length == 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                    <h2 className="mb-4 text-2xl font-bold text-gray-900">
                        Você ainda não fez propostas para nossos produtos 🙄
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Explore nossos produtos agro e faça sua primeira proposta!
                    </p>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200 max-w-md mx-auto">
                        <p className="text-green-700 mb-4">
                            Encontre produtos de qualidade e negocie diretamente com os produtores.
                        </p>
                        <a 
                            href="/" 
                            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition duration-200 font-medium inline-block"
                        >
                            Explorar Produtos
                        </a>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {/* Resumo Estatístico */}
                    <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 border-b">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900">{propostas.length}</div>
                                <div className="text-sm text-gray-600">Total de Propostas</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{propostasRespondidas}</div>
                                <div className="text-sm text-gray-600">Respondidas</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-yellow-600">{propostasPendentes}</div>
                                <div className="text-sm text-gray-600">Pendentes</div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 font-semibold">
                                        Produto
                                    </th>
                                    <th scope="col" className="px-6 py-4 font-semibold">
                                        Foto
                                    </th>
                                    <th scope="col" className="px-6 py-4 font-semibold">
                                        Sua Proposta
                                    </th>
                                    <th scope="col" className="px-6 py-4 font-semibold">
                                        Resposta
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {propostasTable}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Rodapé Informativo */}
                    <div className="p-4 bg-gray-50 border-t">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <p className="text-sm text-gray-600 mb-2 md:mb-0">
                                <span className="font-semibold">{propostas.length}</span> propostas enviadas • 
                                <span className="font-semibold text-green-600 mx-1">{propostasRespondidas}</span> respondidas • 
                                <span className="font-semibold text-yellow-600 mx-1">{propostasPendentes}</span> pendentes
                            </p>
                            <div className="text-xs text-gray-500">
                                Última atualização: {new Date().toLocaleDateString('pt-BR')}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Dicas para o usuário */}
            {cliente.id && cliente.token && propostas.length > 0 && (
                <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-800 mb-2">💡 Dicas:</h3>
                    <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
                        <li>Propostas respondidas em verde indicam que o vendedor já te respondeu</li>
                        <li>Propostas em amarelo estão aguardando resposta do vendedor</li>
                        <li>Verifique regularmente suas propostas para não perder oportunidades</li>
                    </ul>
                </div>
            )}
        </section>
    )
}