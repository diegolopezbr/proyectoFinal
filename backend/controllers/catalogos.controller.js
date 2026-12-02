import Cliente from '../models/Cliente.js';
import Producto from '../models/Producto.js';
import Pedido from '../models/Pedido.js';

export const listarClientes = async (req, res) => {
  const filtro = {};
  if (req.query.disponibles === 'true') {
    filtro._id = { $in: await Pedido.distinct('cliente', { estatus: { $ne: 'terminado' } }) };
  }
  const clientes = await Cliente.find(filtro).sort({ nombre: 1 });
  res.json(clientes);
};

export const listarProductos = async (req, res) => {
  const productos = await Producto.find().sort({ nombre: 1 });
  res.json(productos);
};
