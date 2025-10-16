import { useAdminStore } from "../context/AdminContext"
import { IoExitOutline } from "react-icons/io5"
import { BiSolidDashboard } from "react-icons/bi"
import { FaUsers, FaListAlt, FaSeedling } from "react-icons/fa" 
import { Link, useNavigate } from "react-router-dom"

export function MenuLateral() {
  const navigate = useNavigate()
  const { deslogaAdmin } = useAdminStore()

  function adminSair() {
    if (confirm("Confirma Saída?")) {
      deslogaAdmin()
      navigate("/", { replace: true })
    }
  }

  return (
    <aside id="default-sidebar" className="fixed mt-24 left-0 z-40 w-64 h-screen transition-transform -translate-x-full sm:translate-x-0" aria-label="Sidebar">
      <div className="h-full px-3 py-4 overflow-y-auto bg-green-600 text-white">
        <ul className="space-y-2 font-medium">
          <li>
            <Link to="/admin" className="flex items-center p-2 hover:bg-green-700 rounded-lg transition-colors">
              <span className="h-5 text-white text-2xl">
                <BiSolidDashboard />
              </span>
              <span className="ms-2 mt-1">Visão Geral</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/produtos" className="flex items-center p-2 hover:bg-green-700 rounded-lg transition-colors">
              <span className="h-5 text-white text-2xl">
                <FaSeedling />
              </span>
              <span className="ms-2 mt-1">Cadastro de Produtos</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/clientes" className="flex items-center p-2 hover:bg-green-700 rounded-lg transition-colors">
              <span className="h-5 text-white text-2xl">
                <FaUsers />
              </span>
              <span className="ms-2 mt-1">Controle de Clientes</span>
            </Link>
          </li>
          <li>
            <Link to="/admin/propostas" className="flex items-center p-2 hover:bg-green-700 rounded-lg transition-colors cursor-pointer">
              <span className="h-5 text-white text-2xl">
                <FaListAlt />
              </span>
              <span className="ms-2 mt-1">Controle de Propostas</span>
            </Link>
          </li>

          <li>
            <span className="flex items-center p-2 hover:bg-green-700 rounded-lg transition-colors cursor-pointer" onClick={adminSair}>
              <span className="h-5 text-white text-2xl">
                <IoExitOutline />
              </span>
              <span className="ms-2 mt-1">Sair do Sistema</span>
            </span>
          </li>
        </ul>
      </div>
    </aside>
  )
}