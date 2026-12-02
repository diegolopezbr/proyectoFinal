import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';

export const Confirmar = ({ abierto, titulo, mensaje, textoBoton = 'Eliminar', cargando, onConfirmar, onCerrar }) => (
  <Dialog open={abierto} onClose={onCerrar} maxWidth="xs" fullWidth>
    <DialogTitle>{titulo}</DialogTitle>
    <DialogContent>
      <DialogContentText>{mensaje}</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onCerrar}>Cancelar</Button>
      <Button variant="contained" color="error" onClick={onConfirmar} loading={cargando}>
        {textoBoton}
      </Button>
    </DialogActions>
  </Dialog>
);
