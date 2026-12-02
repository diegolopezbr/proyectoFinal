import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { api } from '../api.js';
import { useAviso } from '../context/AvisoContext.jsx';
import { imprimirPdf, urlVistaPdf } from '../utils/archivos.js';

const Dato = ({ label, valor }) => (
  <TextField label={label} value={valor} slotProps={{ input: { readOnly: true } }} fullWidth />
);

export const GenerarEtiqueta = () => {
  const avisar = useAviso();

  const [clientes, setClientes] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [pedidoId, setPedidoId] = useState('');
  const [siguiente, setSiguiente] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargarClientes = useCallback(() => {
    api('/clientes?disponibles=true')
      .then(setClientes)
      .catch((e) => avisar(e.message, 'error'));
  }, [avisar]);

  useEffect(cargarClientes, [cargarClientes]);

  useEffect(() => {
    setPedidoId('');
    setPedidos([]);
    if (!clienteId) return;
    api(`/pedidos?cliente=${clienteId}&disponibles=true`)
      .then(setPedidos)
      .catch((e) => avisar(e.message, 'error'));
  }, [clienteId, avisar]);

  const cargarSiguiente = useCallback(async () => {
    setSiguiente(null);
    setVistaPrevia('');
    if (!pedidoId) return;
    try {
      const [datos, pdf] = await Promise.all([
        api(`/pedidos/${pedidoId}/siguiente-caja`),
        api(`/etiquetas/vista-previa?pedido=${pedidoId}`),
      ]);
      setSiguiente(datos);
      setVistaPrevia(urlVistaPdf(pdf));
    } catch (e) {
      avisar(e.message, 'error');
    }
  }, [pedidoId, avisar]);

  useEffect(() => {
    cargarSiguiente();
  }, [cargarSiguiente]);

  const guardarEImprimir = async () => {
    setGuardando(true);
    try {
      const etiqueta = await api('/etiquetas', { metodo: 'POST', body: { pedido: pedidoId } });
      imprimirPdf(await api(`/etiquetas/${etiqueta._id}/pdf`));
      avisar(`Etiqueta guardada: caja ${etiqueta.caja}`);

      const pendientes = await api(`/pedidos?cliente=${clienteId}&disponibles=true`);
      setPedidos(pendientes);
      if (pendientes.some((p) => p._id === pedidoId)) {
        await cargarSiguiente();
      } else {
        setPedidoId('');
        if (!pendientes.length) {
          setClienteId('');
          cargarClientes();
        }
      }
    } catch (e) {
      avisar(e.message, 'error');
      cargarSiguiente();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 820, mx: 'auto' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
        <Typography variant="h5" sx={{ fontWeight: 500 }}>
          Genera etiqueta
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Llena los datos de la etiqueta
        </Typography>

        <Stack spacing={2.5}>
          <TextField select label="Cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)} fullWidth>
            {clientes.map((c) => (
              <MenuItem key={c._id} value={c._id}>
                {c.nombre}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Pedido"
            value={pedidoId}
            onChange={(e) => setPedidoId(e.target.value)}
            disabled={!clienteId}
            fullWidth
          >
            {pedidos.map((p) => (
              <MenuItem key={p._id} value={p._id}>
                Pedido {p.numero}
              </MenuItem>
            ))}
          </TextField>

          <Dato label="Producto" valor={siguiente?.pedido.producto ?? ''} />
          <Dato label="Caja" valor={siguiente?.caja ?? ''} />
          <Dato label="Piezas" valor={siguiente?.piezas ?? ''} />
        </Stack>

        {vistaPrevia && (
          <Box sx={{ mt: 3, mx: 'auto', maxWidth: 520, height: 440, borderRadius: 2, overflow: 'hidden' }}>
            <Box component="iframe" src={vistaPrevia} title="Vista previa" sx={{ width: '100%', height: '100%', border: 0 }} />
          </Box>
        )}

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button variant="contained" size="large" onClick={guardarEImprimir} disabled={!siguiente} loading={guardando}>
            Guardar e imprimir
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
