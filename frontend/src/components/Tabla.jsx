import { DataGrid } from '@mui/x-data-grid';
import { esES } from '@mui/x-data-grid/locales';

export const Tabla = (props) => (
  <DataGrid
    getRowId={(fila) => fila._id}
    localeText={esES.components.MuiDataGrid.defaultProps.localeText}
    disableRowSelectionOnClick
    pageSizeOptions={[5, 10, 25]}
    initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
    sx={{
      bgcolor: 'background.paper',
      border: '1px solid #e3e7ef',
      '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700 },
    }}
    autoHeight
    {...props}
  />
);
