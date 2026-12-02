import Empleado from '../models/Empleado.js';

export const crearAdminInicial = async () => {
  if (await Empleado.exists({})) return;

  const numero = Number(process.env.ADMIN_NUMERO);
  const password = process.env.ADMIN_PASSWORD;
  if (!Number.isInteger(numero) || !password) {
    console.warn('No hay empleados. Define ADMIN_NUMERO y ADMIN_PASSWORD en el .env para crear el primer administrador.');
    return;
  }

  await Empleado.create({
    numero,
    password,
    nombre: process.env.ADMIN_NOMBRE || 'Administrador',
    apellido: process.env.ADMIN_APELLIDO || 'BIC',
    turno: 'Matutino',
    rol: 'administrador',
  });
  console.log(`Administrador inicial creado: empleado ${numero}`);
};
