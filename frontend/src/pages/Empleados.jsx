import { useCallback, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAviso } from '../context/AvisoContext.jsx';
import { Tabla } from '../components/Tabla.jsx';
import { Confirmar } from '../components/Confirmar.jsx';

const VACIO = { numero: '', nombre: '', apellido: '', turno: 'Matutino', rol: 'operador', password: '' };

export const Empleados = () => {
  const { usuario } = useAuth();
  const avisar = useAviso();

  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [borrando, setBorrando] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setEmpleados(await api('/empleados'));
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [avisar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const { _id, ...datos } = formulario;
    if (_id && !datos.password) delete datos.password;
    try {
      if (_id) await api(`/empleados/${_id}`, { metodo: 'PUT', body: datos });
      else await api('/empleados', { metodo: 'POST', body: datos });
      avisar(_id ? 'Empleado actualizado' : 'Empleado creado');
      setFormulario(null);
      cargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    setGuardando(true);
    try {
      const { mensaje } = await api(`/empleados/${borrando._id}`, { metodo: 'DELETE' });
      avisar(mensaje);
      setBorrando(null);
      cargar();
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const columnas = [
    { field: 'numero', headerName: 'No. empleado', width: 130, type: 'number', align: 'left', headerAlign: 'left' },
    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 140 },
    { field: 'apellido', headerName: 'Apellido', flex: 1, minWidth: 140 },
    { field: 'turno', headerName: 'Turno', width: 130, type: 'singleSelect', valueOptions: ['Matutino', 'Vespertino', 'Nocturno'] },
    {
      field: 'rol',
      headerName: 'Rol',
      width: 150,
      type: 'singleSelect',
      valueOptions: ['operador', 'administrador'],
      renderCell: ({ value }) => (
        <Chip label={value} size="small" color={value === 'administrador' ? 'primary' : 'default'} variant="outlined" />
      ),
    },
    {
      field: 'acciones',
      headerName: 'Acción',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <>
          <Tooltip title="Editar">
            <IconButton color="primary" onClick={() => setFormulario({ ...VACIO, ...row, password: '' })}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={row.numero === usuario.numero ? 'No puedes eliminar tu propio usuario' : 'Eliminar'}>
            <span>
              <IconButton color="error" disabled={row.numero === usuario.numero} onClick={() => setBorrando(row)}>
                <DeleteIcon />
              </IconButton>
            </span>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setFormulario(VACIO)}>
          Nuevo empleado
        </Button>
      </Stack>

      <Tabla rows={empleados} columns={columnas} loading={cargando} />

      <Dialog open={Boolean(formulario)} onClose={() => setFormulario(null)} maxWidth="sm" fullWidth>
        {formulario && (
          <form onSubmit={guardar}>
            <DialogTitle>{formulario._id ? `Editar empleado ${formulario.numero}` : 'Nuevo empleado'}</DialogTitle>
            <DialogContent>
              <Stack spacing={2.5} sx={{ pt: 1 }}>
                <TextField
                  label="Número de empleado"
                  value={formulario.numero}
                  onChange={(e) => setFormulario({ ...formulario, numero: e.target.value.replace(/\D/g, '') })}
                  required
                />
                <Stack direction="row" spacing={2.5}>
                  <TextField label="Nombre" value={formulario.nombre} onChange={cambiar('nombre')} required fullWidth />
                  <TextField label="Apellido" value={formulario.apellido} onChange={cambiar('apellido')} required fullWidth />
                </Stack>
                <Stack direction="row" spacing={2.5}>
                  <TextField select label="Turno" value={formulario.turno} onChange={cambiar('turno')} fullWidth>
                    {['Matutino', 'Vespertino', 'Nocturno'].map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField select label="Rol" value={formulario.rol} onChange={cambiar('rol')} fullWidth>
                    <MenuItem value="operador">Operador</MenuItem>
                    <MenuItem value="administrador">Administrador</MenuItem>
                  </TextField>
                </Stack>
                <TextField
                  label="Contraseña"
                  type="password"
                  value={formulario.password}
                  onChange={cambiar('password')}
                  required={!formulario._id}
                  helperText={formulario._id ? 'Déjala vacía para no cambiarla' : 'Mínimo 6 caracteres'}
                  autoComplete="new-password"
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setFormulario(null)}>Cancelar</Button>
              <Button type="submit" variant="contained" loading={guardando}>
                Guardar
              </Button>
            </DialogActions>
          </form>
        )}
      </Dialog>

      <Confirmar
        abierto={Boolean(borrando)}
        titulo={`¿Eliminar al empleado ${borrando?.numero}?`}
        mensaje={`${borrando?.nombre} ${borrando?.apellido} ya no podrá iniciar sesión.`}
        cargando={guardando}
        onConfirmar={eliminar}
        onCerrar={() => setBorrando(null)}
      />
    </>
  );
};
