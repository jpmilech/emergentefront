import { Link } from "react-router-dom"
import { useClienteStore } from "../context/ClienteContext"
import { useNavigate } from "react-router-dom"

export default function Titulo() {
    const { cliente, deslogaCliente } = useClienteStore()
    const navigate = useNavigate()

    function clienteSair() {
        if (confirm("Confirma saída do sistema?")) {
            deslogaCliente()
            localStorage.removeItem("clienteKey")
            localStorage.removeItem("cliente-storage")
            navigate("/")
        }
    }

    const getPrimeiroNome = () => {
        if (!cliente.nome) return "Usuário";
        return cliente.nome.split(' ')[0];
    }

    return (
        <nav className="bg-green-700 border-green-800 shadow-lg">
            <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
                <Link to="/" className="flex items-center space-x-3 rtl:space-x-reverse">
                    <img src="/logo-connectagro.png" className="h-12" alt="ConnectAgro" />
                    <span className="self-center text-2xl font-semibold whitespace-nowrap text-white">
                        ConnectAgro
                    </span>
                </Link>
                
                <div className="hidden w-full md:block md:w-auto" id="navbar-solid-bg">
                    <ul className="flex flex-col font-medium mt-4 rounded-lg md:space-x-8 rtl:space-x-reverse md:flex-row md:mt-0 md:border-0 md:bg-transparent">
                        <li className="flex items-center space-x-4">
                            {cliente.id ? (
                                <>
                                    <span className="text-green-200 font-semibold text-sm md:text-base">
                                        👋 Olá, {getPrimeiroNome()}
                                    </span>
                                    <Link 
                                        to="/minhasPropostas" 
                                        className="text-white font-bold bg-orange-600 hover:bg-orange-700 focus:ring-2 focus:outline-none focus:ring-orange-400 rounded-lg text-sm px-4 py-2 text-center transition duration-200"
                                    >
                                        Minhas Propostas
                                    </Link>
                                    <button 
                                        onClick={clienteSair}
                                        className="text-white font-bold bg-red-600 hover:bg-red-700 focus:ring-2 focus:outline-none focus:ring-red-400 rounded-lg text-sm px-4 py-2 text-center transition duration-200 cursor-pointer"
                                    >
                                        Sair
                                    </button>
                                </>
                            ) : (
                                <Link 
                                    to="/login" 
                                    className="text-white font-bold bg-orange-600 hover:bg-orange-700 focus:ring-2 focus:outline-none focus:ring-orange-400 rounded-lg text-sm px-4 py-2 text-center transition duration-200"
                                >
                                    Identifique-se
                                </Link>
                            )}
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    )
}