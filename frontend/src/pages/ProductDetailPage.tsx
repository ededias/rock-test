import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Typography,
} from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import { Product } from '../types'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.data ?? res.data))
      .catch(() => setError('Produto não encontrado.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !product) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Voltar aos produtos
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/')} sx={{ mb: 3 }}>
        Voltar aos produtos
      </Button>

      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <Box
          component="img"
          src={product.image_url || `https://placehold.co/640x480?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          sx={{ width: { xs: '100%', sm: 340 }, height: 300, objectFit: 'cover', borderRadius: 2 }}
        />

        <Box sx={{ flex: 1, minWidth: 240 }}>
          {product.category && (
            <Chip label={product.category.name} color="primary" variant="outlined" sx={{ mb: 2 }} />
          )}
          <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="h5" color="primary" fontWeight={700} sx={{ mb: 2 }}>
            R$ {Number(product.price).toFixed(2)}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            {product.description || 'Sem descrição disponível.'}
          </Typography>
        </Box>
      </Box>
    </Container>
  )
}
