import mongoose from 'mongoose';

const etiquetaSchema = new mongoose.Schema(
  {
    numero: { type: Number, required: true, unique: true },
    pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'Pedido', required: true },
    caja: { type: Number, required: true, min: 1 },
    piezas: { type: Number, required: true, min: 1 },
    empleado: { type: mongoose.Schema.Types.ObjectId, ref: 'Empleado', required: true },
    reimpresiones: { type: Number, default: 0 },
    fecha: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

etiquetaSchema.index({ pedido: 1, caja: 1 }, { unique: true });
etiquetaSchema.index({ empleado: 1, fecha: -1 });

export default mongoose.model('Etiqueta', etiquetaSchema);
