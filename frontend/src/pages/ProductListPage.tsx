import { Alert, Box, CircularProgress, Container, Grid, Typography } from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import api from '../api/axios'
import Pagination from '../components/Pagination'
import ProductCard from '../components/ProductCard'
import SearchFilter from '../components/SearchFilter'
import { Category, PaginationMeta, Product } from '../types'

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 12, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    api.get<{ data: Category[] }>('/categories').then((res) => setCategories(res.data.data))
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [categoryId])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params: Record<string, string | number> = { page, per_page: 12 }
      if (debouncedSearch) params.search = debouncedSearch
      if (categoryId) params.category = categoryId

      const res = await api.get('/products', { params })
      setProducts(res.data.data)
      setMeta(res.data.meta)
    } catch {
      setError('Erro ao listar produtos, tente novamente.')
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, categoryId])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
        Produtos
      </Typography>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        categories={categories}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : products.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 8 }}>
          Nenhum produto encontrado.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      )}

      <Pagination currentPage={meta.current_page} lastPage={meta.last_page} onPageChange={setPage} />
    </Container>
  )
}
