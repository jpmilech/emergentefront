import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { PropostaType } from "../utils/PropostaType";

const apiUrl = import.meta.env.VITE_API_URL;

type Inputs = {
  resposta: string;
};

export default function AdminPropostas() {
  const [propostas, setPropostas] = useState<PropostaType[]>([]);
  const [propostaSelecionada, setPropostaSelecionada] = useState<PropostaType | null>(null);
  
  const { register, handleSubmit, reset } = useForm<Inputs>();

  useEffect(() => {
    carregarPropostas();
  }, []);

  async function carregarPropostas() {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await fetch(`${apiUrl}/propostas`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const dados = await response.json();
        setPropostas(dados.propostas || dados);
      } else {
        toast.error("Erro ao carregar propostas");
      }
    } catch (error) {
      toast.error("Erro ao carregar propostas");
    }
  }

  function selecionarProposta(proposta: PropostaType) {
    setPropostaSelecionada(proposta);
    reset({ resposta: proposta.resposta || "" });
  }

  async function onSubmit(data: Inputs) {
    if (!propostaSelecionada) return;

    try {
      const token = localStorage.getItem("adminToken");
      const response = await fetch(`${apiUrl}/propostas/${propostaSelecionada.id}/responder`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ resposta: data.resposta })
      });

      if (response.ok) {
        toast.success("Resposta enviada com sucesso!");
        carregarPropostas();
        setPropostaSelecionada(null);
        reset();
      } else {
        toast.error("Erro ao enviar resposta");
      }
    } catch (error) {
      toast.error("Erro ao processar resposta");
    }
  }

  function dataDMA(data: string) {
    try {
      const dataObj = new Date(data);
      return dataObj.toLocaleDateString('pt-BR');
    } catch {
      const ano = data.substring(0, 4);
      const mes = data.substring(5, 7);
      const dia = data.substring(8, 10);
      return `${dia}/${mes}/${ano}`;
    }
  }

  return (
    <div className="container mt-24">
      <h2 className="text-3xl mb-4 font-bold">Controle de Propostas</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lista de Propostas */}
        <div className="bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-bold p-4 border-b">Propostas Recebidas</h3>
          
          <div className="max-h-96 overflow-y-auto">
            {propostas.map((proposta) => (
              <div
                key={proposta.id}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                  propostaSelecionada?.id === proposta.id ? "bg-blue-50" : ""
                }`}
                onClick={() => selecionarProposta(proposta)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold">
                      {proposta.produto.nome}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Cliente: {proposta.cliente.nome}
                    </p>
                    <p className="text-sm text-gray-600">
                      Categoria: {proposta.produto.categorias.nome}
                    </p>
                    <p className="text-sm text-gray-600">
                      Data: {dataDMA(proposta.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      proposta.resposta
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {proposta.resposta ? "Respondida" : "Pendente"}
                  </span>
                </div>
                <p className="mt-2 text-sm line-clamp-2">{proposta.descricao}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Formulário de Resposta */}
        <div className="bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-bold p-4 border-b">
            {propostaSelecionada ? "Responder Proposta" : "Selecione uma Proposta"}
          </h3>

          {propostaSelecionada && (
            <div className="p-4">
              <div className="mb-4">
                <h4 className="font-bold text-lg">
                  {propostaSelecionada.produto.nome}
                </h4>
                <p className="text-sm text-gray-600">
                  <strong>Cliente:</strong> {propostaSelecionada.cliente.nome}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> {propostaSelecionada.cliente.email}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Categoria:</strong> {propostaSelecionada.produto.categorias.nome}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Data:</strong> {dataDMA(propostaSelecionada.createdAt)}
                </p>
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded">
                <strong>Proposta do Cliente:</strong>
                <p className="mt-1">{propostaSelecionada.descricao}</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Sua Resposta
                  </label>
                  <textarea
                    {...register("resposta", { required: true })}
                    className="w-full p-3 border rounded h-32 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Digite sua resposta para o cliente..."
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-200"
                  >
                    Enviar Resposta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPropostaSelecionada(null);
                      reset();
                    }}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition duration-200"
                  >
                    Cancelar
                  </button>
                </div>
              </form>

              {propostaSelecionada.resposta && (
                <div className="mt-4 p-3 bg-green-50 rounded border border-green-200">
                  <strong>Resposta Anterior:</strong>
                  <p className="mt-1">{propostaSelecionada.resposta}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Respondida em: {dataDMA(propostaSelecionada.updatedAt as string)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}