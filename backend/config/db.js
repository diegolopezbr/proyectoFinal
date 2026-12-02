import mongoose from 'mongoose';

export const conectarDB = async () => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Conectado a MongoDB (${mongoose.connection.name})`);
};
