import {
  Avatar,
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import {
  CategoryOutlined,
  Inventory2Outlined,
  LoginOutlined,
  LogoutOutlined,
  PersonAddOutlined,
  ShoppingBagOutlined,
  StorefrontOutlined,
} from '@mui/icons-material'
import { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const DRAWER_WIDTH = 240

interface NavItem {
  label: string
  to: string
  icon: ReactNode
  exact?: boolean
}

const catalogItems: NavItem[] = [
  { label: 'Produtos', to: '/', icon: <StorefrontOutlined />, exact: true },
]

const adminItems: NavItem[] = [
  { label: 'Produtos', to: '/admin/products', icon: <Inventory2Outlined /> },
  { label: 'Categorias', to: '/admin/categories', icon: <CategoryOutlined /> },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function isActive(item: NavItem): boolean {
    if (item.exact) return location.pathname === item.to
    return location.pathname.startsWith(item.to)
  }

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Branding */}
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <ShoppingBagOutlined color="primary" />
          <Typography variant="h6" fontWeight={700} color="primary" noWrap>
            E-commerce
          </Typography>
        </Box>

        <Divider />

        {/* Catálogo */}
        <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
          <Typography variant="overline" color="text.secondary" fontSize={10}>
            Catálogo
          </Typography>
        </Box>
        <List dense>
          {catalogItems.map((item) => (
            <ListItem key={item.to} disablePadding>
              <ListItemButton
                selected={isActive(item)}
                onClick={() => navigate(item.to)}
                sx={{ borderRadius: 1, mx: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        {/* Admin — só autenticado */}
        {user && (
          <>
            <Divider sx={{ mt: 1 }} />
            <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
              <Typography variant="overline" color="text.secondary" fontSize={10}>
                Gerenciar
              </Typography>
            </Box>
            <List dense>
              {adminItems.map((item) => (
                <ListItem key={item.to} disablePadding>
                  <ListItemButton
                    selected={isActive(item)}
                    onClick={() => navigate(item.to)}
                    sx={{ borderRadius: 1, mx: 1 }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}

        {/* Spacer */}
        <Box sx={{ flexGrow: 1 }} />

        {/* Conta */}
        <Divider />
        {user ? (
          <List dense>
            <ListItem sx={{ gap: 1 }}>
              <Avatar sx={{ width: 28, height: 28, fontSize: 13, bgcolor: 'primary.main' }}>
                {user.name[0].toUpperCase()}
              </Avatar>
              <ListItemText
                primary={user.name}
                primaryTypographyProps={{ variant: 'body2', fontWeight: 600, noWrap: true }}
              />
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout} sx={{ borderRadius: 1, mx: 1 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <LogoutOutlined fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Sair" />
              </ListItemButton>
            </ListItem>
          </List>
        ) : (
          <List dense>
            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate('/login')} sx={{ borderRadius: 1, mx: 1 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <LoginOutlined fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Entrar" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate('/register')} sx={{ borderRadius: 1, mx: 1 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <PersonAddOutlined fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Cadastrar" />
              </ListItemButton>
            </ListItem>
          </List>
        )}
        <Box sx={{ pb: 1 }} />
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', overflowX: 'hidden' }}>
        {children}
      </Box>
    </Box>
  )
}
