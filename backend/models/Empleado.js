import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const TURNOS = ['Matutino', 'Vespertino', 'Nocturno'];
export const ROLES = ['operador', 'administrador'];

const empleadoSchema = new mongoose.Schema(
  {
    numero: {
      type: Number,
      required: [true, 'El número de empleado es obligatorio'],
      unique: true,
      min: [1, 'El número de empleado debe ser mayor que 0'],
      validate: { validator: Number.isInteger, message: 'El número de empleado debe ser entero' },
    },
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    apellido: { type: String, required: [true, 'El apellido es obligatorio'], trim: true },
    turno: {
      type: String,
      required: [true, 'El turno es obligatorio'],
      enum: { values: TURNOS, message: 'El turno debe ser Matutino, Vespertino o Nocturno' },
    },
    rol: {
      type: String,
      enum: { values: ROLES, message: 'El rol debe ser operador o administrador' },
      default: 'operador',
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false,
    },
  },
  { timestamps: true }
);

empleadoSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

empleadoSchema.methods.compararPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

empleadoSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Empleado', empleadoSchema);
