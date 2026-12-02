import mongoose from 'mongoose';

const clienteSchema = new mongoose.Schema(
  {
    clave: { type: Number, unique: true, sparse: true },
    nombre: { type: String, required: [true, 'El nombre del cliente es obligatorio'], trim: true },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model('Cliente', clienteSchema);
