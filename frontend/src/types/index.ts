export interface Category {
  id: number
  name: string
  created_at: string
}

export interface Product {
  id: number
  name: string
  description: string | null
  price: string
  image_url: string | null
  category: Category | null
  created_at: string
}

export interface User {
  id: number
  name: string
  email: string
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ValidationErrors {
  [key: string]: string[]
}
