import { useCallback, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import PrintIcon from '@mui/icons-material/Print';
import EditIcon from '@mui/icons-material/EditOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAviso } from '../context/AvisoContext.jsx';
import { descargarArchivo, imprimirPdf, urlVistaPdf } from '../utils/archivos.js';
import { formatearFecha } from '../utils/formato.js';
import { Tabla } from './Tabla.jsx';
import { DialogoPdf } from './DialogoPdf.jsx';
import { DialogoEditarEtiqueta } from './DialogoEditarEtiqueta.jsx';
import { Confirmar } from './Confirmar.jsx';

export const TablaEtiquetas = () => {
  const { usuario } = useAuth();
  const avisar = useAviso();
  const esOperador = usuario.rol === 'operador';

  const [etiquetas, setEtiquetas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [vista, setVista] = useState(null);
  const [editando, setEditando] = useState(null);
  const [borrando, setBorrando] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setEtiquetas(await api('/etiquetas'));
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setCargando(false);
    }
  }, [avisar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const reimprimir = async (etiqueta) => {
    try {
      imprimirPdf(await api(`/etiquetas/${etiqueta._id}/reimprimir`, { metodo: 'POST' }));
    } catch (e) {
      avisar(e.message, 'error');
    }
  };

  const ver = async (etiqueta) => {
    try {
      setVista({ url: urlVistaPdf(await api(`/etiquetas/${etiqueta._id}/pdf`)), etiqueta });
    } catch (e) {
      avisar(e.message, 'error');
    }
  };

  const descargarEtiqueta = async (etiqueta) => {
    try {
      const pdf = await api(`/etiquetas/${etiqueta._id}/pdf`);
      descargarArchivo(pdf, `etiqueta-pedido-${etiqueta.pedido}-caja-${etiqueta.caja}.pdf`);
    } catch (e) {
      avisar(e.message, 'error');
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      const { mensaje } = await api(`/etiquetas/${borrando._id}`, { metodo: 'DELETE' });
      avisar(mensaje);
      setBorrando(null);
      cargar();
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  const descargar = async () => {
    try {
      const hoy = new Date().toISOString().slice(0, 10);
      if (esOperador) descargarArchivo(await api('/reportes/turno/excel'), `reporte-turno-${hoy}.xlsx`);
      else descargarArchivo(await api('/etiquetas/excel'), `etiquetas-${hoy}.xlsx`);
    } catch (e) {
      avisar(e.message, 'error');
    }
  };

  const columnas = [
    ...(esOperador ? [] : [{ field: 'numero', headerName: 'Id', flex: 0.4, type: 'number', align: 'left', headerAlign: 'left' }]),
    { field: 'pedido', headerName: 'Pedido', flex: 0.6, type: 'number', align: 'left', headerAlign: 'left' },
    { field: 'cliente', headerName: 'Cliente', flex: 1.4 },
    { field: 'producto', headerName: 'Producto', flex: 0.8 },
    { field: 'caja', headerName: 'Caja', flex: 0.5, type: 'number', align: 'left', headerAlign: 'left' },
    {
      field: 'fecha',
      headerName: 'Fecha',
      flex: 1,
      type: 'dateTime',
      valueGetter: (valor) => valor && new Date(valor),
      valueFormatter: (valor) => formatearFecha(valor),
    },
    {
      field: 'acciones',
      headerName: 'Acción',
      width: 180,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Box>
          <Tooltip title="Imprimir">
            <IconButton onClick={() => reimprimir(row)}>
              <PrintIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton color="primary" onClick={() => setEditando(row)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Ver">
            <IconButton onClick={() => ver(row)}>
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          {!esOperador && (
            <Tooltip title="Descargar">
              <IconButton onClick={() => descargarEtiqueta(row)}>
                <DownloadIcon />
              </IconButton>
            </Tooltip>
          )}
          {esOperador && (
            <Tooltip title="Eliminar">
              <span>
                <IconButton
                  color="error"
                  onClick={() => setBorrando(row)}
                  disabled={row.empleadoNumero !== usuario.numero}
                >
                  <DeleteIcon />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <>
      <Tabla
        rows={etiquetas}
        columns={columnas}
        loading={cargando}
        initialState={{
          pagination: { paginationModel: { pageSize: 5 } },
          sorting: { sortModel: [{ field: 'fecha', sort: 'desc' }] },
        }}
      />

      <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained" onClick={descargar}>
          {esOperador ? 'Descargar reporte del turno' : 'Descargar Excel'}
        </Button>
      </Stack>

      <DialogoPdf
        url={vista?.url}
        titulo={`Etiqueta del pedido ${vista?.etiqueta.pedido ?? ''}`}
        onImprimir={() => {
          reimprimir(vista.etiqueta);
          setVista(null);
        }}
        onCerrar={() => setVista(null)}
      />

      <DialogoEditarEtiqueta
        etiqueta={editando}
        onCerrar={() => setEditando(null)}
        onGuardado={() => {
          setEditando(null);
          cargar();
        }}
      />

      <Confirmar
        abierto={Boolean(borrando)}
        titulo="¿Eliminar etiqueta?"
        mensaje={`Pedido ${borrando?.pedido}, caja ${borrando?.caja}.`}
        cargando={procesando}
        onConfirmar={eliminar}
        onCerrar={() => setBorrando(null)}
      />
    </>
  );
};
