import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { api } from '../api.js';
import { useAviso } from '../context/AvisoContext.jsx';

const SoloLectura = ({ label, valor }) => (
  <TextField label={label} value={valor ?? ''} slotProps={{ input: { readOnly: true } }} fullWidth />
);

export const DialogoEditarEtiqueta = ({ etiqueta, onCerrar, onGuardado }) => {
  const avisar = useAviso();
  const [clientes, setClientes] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [pedidoId, setPedidoId] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!etiqueta) return;
    setPedidoId(etiqueta.pedidoId);
    Promise.all([api('/clientes'), api(`/pedidos/${etiqueta.pedidoId}`)])
      .then(([lista, actual]) => {
        setClientes(lista);
        setClienteId(actual.clienteId);
      })
      .catch((e) => avisar(e.message, 'error'));
  }, [etiqueta, avisar]);

  useEffect(() => {
    if (!clienteId || !etiqueta) return;
    api(`/pedidos?cliente=${clienteId}`)
      .then((lista) => {
        setPedidos(lista.filter((p) => p._id === etiqueta.pedidoId || p.estatus !== 'terminado'));
      })
      .catch((e) => avisar(e.message, 'error'));
  }, [clienteId, etiqueta, avisar]);

  const cambiarCliente = (id) => {
    setClienteId(id);
    setPedidoId('');
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      await api(`/etiquetas/${etiqueta._id}`, { metodo: 'PUT', body: { pedido: pedidoId } });
      avisar('Etiqueta actualizada');
      onGuardado();
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const pedidoElegido = pedidos.find((p) => p._id === pedidoId);
  const cambio = pedidoId && pedidoId !== etiqueta?.pedidoId;

  return (
    <Dialog open={Boolean(etiqueta)} onClose={onCerrar} maxWidth="sm" fullWidth>
      <DialogTitle>
        Editar etiqueta {etiqueta?.caja} del Pedido {etiqueta?.pedido}
      </DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          Llena los datos de la etiqueta
        </Typography>
        <Stack spacing={2.5}>
          <SoloLectura label="Caja" valor={etiqueta?.caja} />
          <TextField select label="Cliente" value={clienteId} onChange={(e) => cambiarCliente(e.target.value)} fullWidth>
            {clientes.map((c) => (
              <MenuItem key={c._id} value={c._id}>
                {c.nombre}
              </MenuItem>
            ))}
          </TextField>
          <TextField select label="Pedido" value={pedidoId} onChange={(e) => setPedidoId(e.target.value)} fullWidth>
            {pedidos.map((p) => (
              <MenuItem key={p._id} value={p._id}>
                Pedido {p.numero}
              </MenuItem>
            ))}
          </TextField>
          <SoloLectura label="Piezas" valor={etiqueta?.piezas} />
          <SoloLectura label="Producto" valor={pedidoElegido?.producto ?? etiqueta?.producto} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, justifyContent: 'flex-start' }}>
        <Button
          variant="contained"
          onClick={onCerrar}
          sx={{ bgcolor: 'grey.800', color: 'white', '&:hover': { bgcolor: 'grey.900' } }}
        >
          Cancelar
        </Button>
        <Button variant="contained" onClick={guardar} disabled={!cambio} loading={guardando}>
          Guardar cambios
        </Button>
      </DialogActions>
    </Dialog>
  );
};
