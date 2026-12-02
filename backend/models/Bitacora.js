import mongoose from 'mongoose';

const bitacoraSchema = new mongoose.Schema(
  {
    accion: { type: String, enum: ['creada', 'editada', 'reimpresa', 'eliminada'], required: true },
    etiqueta: { type: Number, required: true },
    empleado: { type: mongoose.Schema.Types.ObjectId, ref: 'Empleado', required: true },
    detalle: { type: String, default: '' },
    fecha: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

bitacoraSchema.index({ etiqueta: 1, fecha: 1 });

export default mongoose.model('Bitacora', bitacoraSchema);
