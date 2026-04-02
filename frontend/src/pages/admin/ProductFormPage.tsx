import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  FormHelperText,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import { Category, ValidationErrors } from '../../types'

interface ProductFormData {
  name: string
  description: string
  price: string
  category_id: string
  image_url: string
}

const emptyForm: ProductFormData = {
  name: '',
  description: '',
  price: '',
  category_id: '',
  image_url: '',
}

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState<ProductFormData>(emptyForm)
  const [categories, setCategories] = useState<Category[]>([])
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [loading, setLoading] = useState(false)
  const [fetchingLoading, setFetchingLoading] = useState(true)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategories = api.get<{ data: Category[] }>('/categories').then((res) =>
      setCategories(res.data.data)
    )

    const fetchProduct = isEdit
      ? api.get(`/products/${id}`).then((res) => {
          const p = res.data.data ?? res.data
          setForm({
            name: p.name ?? '',
            description: p.description ?? '',
            price: String(p.price ?? ''),
            category_id: String(p.category?.id ?? ''),
            image_url: p.image_url ?? '',
          })
        })
      : Promise.resolve()

    Promise.all([fetchCategories, fetchProduct]).finally(() => setFetchingLoading(false))
  }, [id, isEdit])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: [] }))
  }

  function handleCategoryChange(e: SelectChangeEvent) {
    setForm((prev) => ({ ...prev, category_id: e.target.value }))
    setErrors((prev) => ({ ...prev, category_id: [] }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setServerError(null)
    setLoading(true)

    const payload = {
      name: form.name,
      description: form.description || undefined,
      price: parseFloat(form.price),
      category_id: parseInt(form.category_id),
      image_url: form.image_url || undefined,
    }

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload)
      } else {
        await api.post('/products', payload)
      }
      navigate('/admin/products')
    } catch (err: any) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {})
      } else {
        setServerError(err.response?.data?.message || 'Erro ao salvar produto.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (fetchingLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/admin/products')} sx={{ mb: 3 }}>
        Voltar
      </Button>

      <Paper elevation={2} sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {isEdit ? 'Editar Produto' : 'Novo Produto'}
        </Typography>

        {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            label="Nome"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            fullWidth
            error={!!errors.name?.length}
            helperText={errors.name?.[0]}
          />

          <TextField
            label="Descrição"
            name="description"
            value={form.description}
            onChange={handleChange}
            fullWidth
            multiline
            rows={3}
            error={!!errors.description?.length}
            helperText={errors.description?.[0]}
          />

          <TextField
            label="Preço"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            required
            fullWidth
            inputProps={{ min: 0, step: '0.01' }}
            InputProps={{ startAdornment: <InputAdornment position="start">R$</InputAdornment> }}
            error={!!errors.price?.length}
            helperText={errors.price?.[0]}
          />

          <FormControl fullWidth required error={!!errors.category_id?.length}>
            <InputLabel>Categoria</InputLabel>
            <Select value={form.category_id} label="Categoria" onChange={handleCategoryChange}>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
            {errors.category_id?.[0] && <FormHelperText>{errors.category_id[0]}</FormHelperText>}
          </FormControl>

          <TextField
            label="URL da imagem"
            name="image_url"
            value={form.image_url}
            onChange={handleChange}
            fullWidth
            placeholder="https://exemplo.com/imagem.jpg"
            error={!!errors.image_url?.length}
            helperText={errors.image_url?.[0]}
          />

          <Button type="submit" variant="contained" disabled={loading} fullWidth size="large">
            {loading ? 'Salvando…' : 'Salvar'}
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}
