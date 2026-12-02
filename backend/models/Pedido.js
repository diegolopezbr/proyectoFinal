import mongoose from 'mongoose';

export const ESTATUS = ['no iniciado', 'progreso', 'terminado'];

const entero = { validator: Number.isInteger, message: '{PATH} debe ser un número entero' };

const pedidoSchema = new mongoose.Schema(
  {
    numero: { type: Number, required: true, unique: true, min: 1, validate: entero },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
    cantidad: { type: Number, required: true, min: [1, 'La cantidad debe ser mayor que 0'], validate: entero },
    piezasPorCaja: { type: Number, required: true, min: 1, validate: entero },
    totalCajas: { type: Number, required: true, min: 1, validate: entero },
    cajasGeneradas: { type: Number, default: 0, min: 0 },
    estatus: { type: String, enum: ESTATUS, default: 'no iniciado' },
    fecha: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

pedidoSchema.virtual('porcentaje').get(function () {
  if (!this.totalCajas) return 0;
  return Math.round((this.cajasGeneradas / this.totalCajas) * 100);
});

pedidoSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Pedido', pedidoSchema);
