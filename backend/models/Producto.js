import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: [true, 'El nombre del producto es obligatorio'], unique: true, trim: true },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model('Producto', productoSchema);
