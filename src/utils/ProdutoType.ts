import type { CategoriaType } from "./CategoriaType"
import type { AdminType } from "./AdminType"

export type ProdutoType = {
    id: number
    nome: string
    descricao: string | null
    preco: number
    estoque: number
    destaque: boolean
    foto: string | null
    unidade: string
    createdAt: Date
    updatedAt: Date
    categoriaId: number
    adminId?: string
    categorias: CategoriaType
    admins?: AdminType
}