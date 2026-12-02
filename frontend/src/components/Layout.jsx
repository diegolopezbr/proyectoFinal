import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { alpha, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MenuIcon from '@mui/icons-material/Menu';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import NoteAddIcon from '@mui/icons-material/NoteAddOutlined';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PeopleIcon from '@mui/icons-material/PeopleAltOutlined';
import LocalOfferIcon from '@mui/icons-material/LocalOfferOutlined';
import { useAuth } from '../context/AuthContext.jsx';

const ANCHO_MENU = 270;

const MENUS = {
  operador: [
    { ruta: '/generar', texto: 'Generar etiqueta', titulo: 'Generar etiquetas', icono: <NoteAddIcon /> },
    { ruta: '/reimpresiones', texto: 'Reimpresiones', titulo: 'Etiquetas', icono: <PrintIcon /> },
  ],
  administrador: [
    { ruta: '/pedidos', texto: 'Pedidos', titulo: 'Pedidos', icono: <ListAltIcon /> },
    { ruta: '/empleados', texto: 'Empleados', titulo: 'Empleados', icono: <PeopleIcon /> },
    { ruta: '/etiquetas', texto: 'Etiquetas', titulo: 'Etiquetas', icono: <LocalOfferIcon /> },
  ],
};

export const Layout = () => {
  const { usuario, cerrarSesion } = useAuth();
  const { pathname } = useLocation();
  const tema = useTheme();
  const esCelular = useMediaQuery(tema.breakpoints.down('md'), { noSsr: true });

  const [menuAbierto, setMenuAbierto] = useState(!esCelular);
  const [anclaOpciones, setAnclaOpciones] = useState(null);

  const opciones = MENUS[usuario.rol] ?? [];
  const actual = opciones.find((o) => pathname.startsWith(o.ruta));

  const contenidoMenu = (
    <>
      <Toolbar />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 2.5 }}>
        <Avatar variant="rounded" sx={{ bgcolor: 'grey.600', width: 46, height: 46 }}>
          <PersonIcon fontSize="large" />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" noWrap sx={{ lineHeight: 1.2 }}>
            {usuario.nombre} {usuario.apellido}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Usuario {usuario.rol === 'administrador' ? 'Administrador' : 'Operador'}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ px: 1.5, py: 1 }}>
        {opciones.map((opcion) => (
          <ListItemButton
            key={opcion.ruta}
            component={NavLink}
            to={opcion.ruta}
            selected={pathname.startsWith(opcion.ruta)}
            onClick={() => esCelular && setMenuAbierto(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.Mui-selected': { bgcolor: (t) => alpha(t.palette.primary.main, 0.1), color: 'primary.main' },
              '&.Mui-selected .MuiListItemIcon-root': { color: 'primary.main' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{opcion.icono}</ListItemIcon>
            <ListItemText primary={opcion.texto} />
          </ListItemButton>
        ))}
      </List>
    </>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMenuAbierto(!menuAbierto)} aria-label="Menú">
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, textAlign: 'center', fontWeight: 400 }} noWrap>
            Empresa BIC control de etiquetas
          </Typography>
          <IconButton color="inherit" edge="end" onClick={(e) => setAnclaOpciones(e.currentTarget)} aria-label="Opciones">
            <MoreVertIcon />
          </IconButton>
          <Menu anchorEl={anclaOpciones} open={Boolean(anclaOpciones)} onClose={() => setAnclaOpciones(null)}>
            <MenuItem onClick={cerrarSesion}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Cerrar sesión
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={esCelular ? 'temporary' : 'persistent'}
        open={menuAbierto}
        onClose={() => setMenuAbierto(false)}
        sx={{
          width: menuAbierto && !esCelular ? ANCHO_MENU : 0,
          flexShrink: 0,
          transition: 'width 200ms',
          '& .MuiDrawer-paper': { width: ANCHO_MENU, boxSizing: 'border-box', borderRight: '1px solid #e3e7ef' },
        }}
      >
        {contenidoMenu}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        <Toolbar />
        <Typography variant="overline" color="text.secondary" sx={{ fontSize: 14, letterSpacing: 1 }}>
          {actual?.titulo}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};
