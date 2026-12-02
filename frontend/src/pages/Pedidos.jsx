import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteIcon from '@mui/icons-material/Delete';
import { api } from '../api.js';
import { useAviso } from '../context/AvisoContext.jsx';
import { formatearFecha } from '../utils/formato.js';
import { Tabla } from '../components/Tabla.jsx';
import { Confirmar } from '../components/Confirmar.jsx';

export const Pedidos = () => {
  const avisar = useAviso();
  const entradaArchivo = useRef(null);

  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [importando, setImportando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [borrando, setBorrando] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setPedidos(await api('/pedidos'));
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [avisar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const importar = async (e) => {
    const archivo = e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    setImportando(true);
    try {
      setResultado(await api('/pedidos/importar', { metodo: 'POST', archivo }));
      cargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setImportando(false);
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      const { mensaje } = await api(`/pedidos/${borrando._id}`, { metodo: 'DELETE' });
      avisar(mensaje);
      setBorrando(null);
      cargar();
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  const columnas = [
    { field: 'numero', headerName: 'Pedido', width: 90, type: 'number', align: 'left', headerAlign: 'left' },
    { field: 'cliente', headerName: 'Cliente', flex: 1.4, minWidth: 180 },
    { field: 'producto', headerName: 'Producto', flex: 0.6, minWidth: 100 },
    { field: 'cantidad', headerName: 'Cantidad', width: 100, type: 'number', align: 'left', headerAlign: 'left' },
    { field: 'totalCajas', headerName: 'Cajas', width: 90, type: 'number', align: 'left', headerAlign: 'left' },
    {
      field: 'porcentaje',
      headerName: 'Avance',
      width: 100,
      type: 'number',
      align: 'left',
      headerAlign: 'left',
      valueFormatter: (valor) => `${valor}%`,
    },
    {
      field: 'estatus',
      headerName: 'Estatus',
      width: 130,
      type: 'singleSelect',
      valueOptions: ['no iniciado', 'progreso', 'terminado'],
    },
    {
      field: 'fecha',
      headerName: 'Fecha',
      width: 150,
      type: 'dateTime',
      valueGetter: (valor) => valor && new Date(valor),
      valueFormatter: (valor) => formatearFecha(valor),
    },
    {
      field: 'acciones',
      headerName: 'Acción',
      width: 80,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Tooltip title={row.estatus === 'no iniciado' ? 'Eliminar' : 'Solo se eliminan pedidos no iniciados'}>
          <span>
            <IconButton color="error" disabled={row.estatus !== 'no iniciado'} onClick={() => setBorrando(row)}>
              <DeleteIcon />
            </IconButton>
          </span>
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <input ref={entradaArchivo} type="file" accept=".csv,.xlsx,.xls" hidden onChange={importar} />
        <Button
          variant="contained"
          startIcon={<UploadFileIcon />}
          onClick={() => entradaArchivo.current.click()}
          loading={importando}
        >
          Importar pedidos
        </Button>
      </Stack>

      <Tabla rows={pedidos} columns={columnas} loading={cargando} />

      <Dialog open={Boolean(resultado)} onClose={() => setResultado(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Resultado de la importación</DialogTitle>
        <DialogContent>
          <Alert severity={resultado?.errores.length ? 'warning' : 'success'} sx={{ mb: 2 }}>
            {resultado?.mensaje}
          </Alert>
          {resultado?.omitidos.length > 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Ya existían: pedidos {resultado.omitidos.join(', ')}
            </Typography>
          )}
          {resultado?.errores.length > 0 && (
            <Box>
              <Typography variant="subtitle2">Filas con error</Typography>
              <List dense>
                {resultado.errores.map((error) => (
                  <ListItem key={error.fila} disableGutters>
                    <ListItemText primary={`Fila ${error.fila}${error.pedido ? ` (pedido ${error.pedido})` : ''}`} secondary={error.mensaje} />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="contained" onClick={() => setResultado(null)}>
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>

      <Confirmar
        abierto={Boolean(borrando)}
        titulo={`¿Eliminar el pedido ${borrando?.numero}?`}
        mensaje={`${borrando?.cliente} · ${borrando?.producto} · ${borrando?.cantidad} piezas`}
        cargando={procesando}
        onConfirmar={eliminar}
        onCerrar={() => setBorrando(null)}
      />
    </>
  );
};
