import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import PrintIcon from '@mui/icons-material/Print';

export const DialogoPdf = ({ url, titulo, onImprimir, onCerrar }) => (
  <Dialog open={Boolean(url)} onClose={onCerrar} maxWidth="sm" fullWidth>
    <DialogTitle>{titulo}</DialogTitle>
    <DialogContent>
      <Box sx={{ height: 420, borderRadius: 2, overflow: 'hidden', bgcolor: '#eef1f7' }}>
        {url && <Box component="iframe" src={url} title={titulo} sx={{ width: '100%', height: '100%', border: 0 }} />}
      </Box>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onCerrar}>Cerrar</Button>
      {onImprimir && (
        <Button variant="contained" startIcon={<PrintIcon />} onClick={onImprimir}>
          Imprimir
        </Button>
      )}
    </DialogActions>
  </Dialog>
);
