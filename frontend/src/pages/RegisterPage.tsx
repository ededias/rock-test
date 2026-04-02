import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { ValidationErrors } from '../types'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState<ValidationErrors & { general?: string[] }>({})
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [e.target.name]: [] }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const res = await api.post('/register', form)
      login(res.data.token, res.data.user)
      navigate('/')
    } catch (err: any) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {})
      } else {
        setErrors({ general: [err.response?.data?.message || 'Falha ao criar conta.'] })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom textAlign="center">
          Criar Conta
        </Typography>

        {errors.general && (
          <Alert severity="error" sx={{ mb: 2 }}>{errors.general[0]}</Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Nome" name="name" value={form.name} onChange={handleChange} required fullWidth error={!!errors.name?.length} helperText={errors.name?.[0]} />
          <TextField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required fullWidth autoComplete="email" error={!!errors.email?.length} helperText={errors.email?.[0]} />
          <TextField label="Senha" type="password" name="password" value={form.password} onChange={handleChange} required fullWidth autoComplete="new-password" error={!!errors.password?.length} helperText={errors.password?.[0] || 'Mín. 8 caracteres, maiúsculas, minúsculas e números'} />
          <TextField label="Confirmar Senha" type="password" name="password_confirmation" value={form.password_confirmation} onChange={handleChange} required fullWidth autoComplete="new-password" />
          <Button type="submit" variant="contained" fullWidth disabled={loading}>
            {loading ? 'Criando conta…' : 'Cadastrar'}
          </Button>
        </Box>

        <Typography variant="body2" textAlign="center" sx={{ mt: 2, cursor: 'pointer' }} onClick={() => navigate('/login')}>
          Já tem uma conta? <strong>Entrar</strong>
        </Typography>
      </Paper>
    </Container>
  )
}
