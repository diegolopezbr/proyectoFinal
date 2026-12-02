import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './context/AuthContext.jsx';
import { inicioPorRol } from './utils/formato.js';
import { RutaProtegida } from './components/RutaProtegida.jsx';
import { Layout } from './components/Layout.jsx';
import { Login } from './pages/Login.jsx';
import { GenerarEtiqueta } from './pages/GenerarEtiqueta.jsx';
import { Reimpresiones } from './pages/Reimpresiones.jsx';
import { Pedidos } from './pages/Pedidos.jsx';
import { Empleados } from './pages/Empleados.jsx';
import { Etiquetas } from './pages/Etiquetas.jsx';

const Inicio = () => {
  const { usuario } = useAuth();
  return <Navigate to={inicioPorRol(usuario?.rol)} replace />;
};

export const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route element={<RutaProtegida />}>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />

        <Route element={<RutaProtegida roles={['operador']} />}>
          <Route path="generar" element={<GenerarEtiqueta />} />
          <Route path="reimpresiones" element={<Reimpresiones />} />
        </Route>

        <Route element={<RutaProtegida roles={['administrador']} />}>
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="empleados" element={<Empleados />} />
          <Route path="etiquetas" element={<Etiquetas />} />
        </Route>
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
