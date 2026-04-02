import {
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { Product } from '../types'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const navigate = useNavigate()

  return (
    <Card
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      onClick={() => navigate(`/products/${product.id}`)}
    >
      <CardActionArea sx={{ flexGrow: 1 }}>
        <CardMedia
          component="img"
          height="180"
          image={product.image_url || `https://placehold.co/640x480?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          sx={{ objectFit: 'cover' }}
        />
        <CardContent>
          {product.category && (
            <Chip
              label={product.category.name}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ mb: 1 }}
            />
          )}
          <Typography variant="h6" component="h2" noWrap>
            {product.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1 }}>
            {product.description?.substring(0, 80)}
            {(product.description?.length ?? 0) > 80 ? '…' : ''}
          </Typography>
          <Typography variant="h6" color="primary" fontWeight={700}>
            R$ {Number(product.price).toFixed(2)}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
