import { FiUsers } from "react-icons/fi"
import { Link } from "react-router-dom"
import { useAdminStore } from "../context/AdminContext"

export function Titulo() {
  const { admin } = useAdminStore()

  return (
    <nav className="bg-green-700 border-green-800 flex flex-wrap justify-between fixed top-0 left-0 w-full z-50 shadow-lg">
      <div className="flex flex-wrap justify-between max-w-screen-xl p-4">
        <Link to="/admin" className="flex items-center space-x-3 rtl:space-x-reverse">
          <img src="/logo-connectagro.png" className="h-16" alt="ConnectAgro" />
          <span className="self-center text-3xl font-semibold whitespace-nowrap text-white">
            ConnectAgro: Admin
          </span>
        </Link>
      </div>
      <div className="flex me-4 items-center font-bold text-white">
        <FiUsers className="mr-2" />
        {admin.nome}
      </div>
    </nav>
  )
}