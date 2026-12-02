import mongoose from 'mongoose';

const contadorSchema = new mongoose.Schema(
  {
    _id: String,
    valor: { type: Number, default: 0 },
  },
  { versionKey: false }
);

const Contador = mongoose.model('Contador', contadorSchema);

export const siguienteNumero = async (nombre) => {
  const contador = await Contador.findOneAndUpdate(
    { _id: nombre },
    { $inc: { valor: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return contador.valor;
};

export default Contador;
