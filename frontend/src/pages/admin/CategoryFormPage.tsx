import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import { ValidationErrors } from '../../types'

export default function CategoryFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [loading, setLoading] = useState(false)
  const [fetchingLoading, setFetchingLoading] = useState(isEdit)
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/categories`)
      .then((res) => {
        const found = res.data.data.find((c: { id: number; name: string }) => String(c.id) === id)
        if (found) setName(found.name)
      })
      .finally(() => setFetchingLoading(false))
  }, [id, isEdit])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setServerError(null)
    setLoading(true)
    try {
      if (isEdit) {
        await api.put(`/categories/${id}`, { name })
      } else {
        await api.post('/categories', { name })
      }
      navigate('/admin/categories')
    } catch (err: any) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {})
      } else {
        setServerError(err.response?.data?.message || 'Erro ao salvar categoria.')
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
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/admin/categories')} sx={{ mb: 3 }}>
        Voltar
      </Button>

      <Paper elevation={2} sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {isEdit ? 'Editar Categoria' : 'Nova Categoria'}
        </Typography>

        {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
            error={!!errors.name?.length}
            helperText={errors.name?.[0]}
            autoFocus
          />
          <Button type="submit" variant="contained" disabled={loading} fullWidth>
            {loading ? 'Salvando…' : 'Salvar'}
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}
