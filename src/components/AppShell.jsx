import MenuIcon from '@mui/icons-material/Menu'
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../utils/helpers'

function getNavItems(role) {

  debugger;
  const common = [
    { label: 'Profile', path: '/profile' },
    { label: 'Change Password', path: '/password' },
  ]

  switch (role) {
    case ROLES.ADMIN:
      return [
        { label: 'Dashboard', path: '/admin' },
        { label: 'Users', path: '/admin/users' },
        { label: 'Stores', path: '/admin/stores' },
        { label: 'Browse Stores', path: '/stores' },
        ...common,
      ]
    case ROLES.OWNER:
      return [
        { label: 'My Dashboard', path: '/owner' },
        { label: 'Browse Stores', path: '/stores' },
        ...common,
      ]
    default:
      return [{ label: 'Stores', path: '/stores' }, ...common]
  }
}

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerOpen, setDrawerOpen] = useState(false)

  const navItems = getNavItems(user?.user?.role)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = (
    <>
      {navItems.map((item) => (
        <Button
          key={item.path}
          component={RouterLink}
          to={item.path}
          color="inherit"
          sx={{
            fontWeight: location.pathname === item.path ? 700 : 400,
          }}
          onClick={() => setDrawerOpen(false)}
        >
          {item.label}
        </Button>
      ))}
      <Button color="inherit" onClick={handleLogout}>
        Logout
      </Button>
    </>
  )

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Review System
          </Typography>
          {!isMobile && (
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" sx={{ mr: 1 }}>
                {user?.name}
              </Typography>
              {navLinks}
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, pt: 2 }} role="presentation">
          <Typography variant="subtitle1" sx={{ px: 2, pb: 1 }}>
            {user?.name}
          </Typography>
          <List>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                selected={location.pathname === item.path}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
            <ListItemButton onClick={handleLogout}>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
        <Outlet />
      </Container>
    </Box>
  )
}
