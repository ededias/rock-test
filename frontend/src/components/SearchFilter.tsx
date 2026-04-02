import {
  Box,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from '@mui/material'
import { Search } from '@mui/icons-material'
import { Category } from '../types'

interface Props {
  search: string
  onSearchChange: (value: string) => void
  categories: Category[]
  categoryId: string | number
  onCategoryChange: (value: string) => void
}

export default function SearchFilter({
  search,
  onSearchChange,
  categories,
  categoryId,
  onCategoryChange,
}: Props) {
  function handleCategoryChange(e: SelectChangeEvent) {
    onCategoryChange(e.target.value)
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
      <TextField
        label="Buscar produtos"
        variant="outlined"
        size="small"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{ flexGrow: 1, minWidth: 220 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search fontSize="small" />
            </InputAdornment>
          ),
        }}
      />

      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel>Categoria</InputLabel>
        <Select value={String(categoryId)} label="Categoria" onChange={handleCategoryChange}>
          <MenuItem value="">Todas as categorias</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat.id} value={String(cat.id)}>
              {cat.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  )
}
