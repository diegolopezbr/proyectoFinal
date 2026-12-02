import { createContext, useCallback, useContext, useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const AvisoContext = createContext(null);

export const AvisoProvider = ({ children }) => {
  const [aviso, setAviso] = useState(null);

  const avisar = useCallback((mensaje, tipo = 'success') => {
    setAviso({ mensaje, tipo, id: Date.now() });
  }, []);

  const cerrar = (evento, razon) => {
    if (razon !== 'clickaway') setAviso(null);
  };

  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      <Snackbar
        key={aviso?.id}
        open={Boolean(aviso)}
        autoHideDuration={4000}
        onClose={cerrar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {aviso && (
          <Alert onClose={cerrar} severity={aviso.tipo} variant="filled" sx={{ width: '100%' }}>
            {aviso.mensaje}
          </Alert>
        )}
      </Snackbar>
    </AvisoContext.Provider>
  );
};

export const useAviso = () => useContext(AvisoContext);
