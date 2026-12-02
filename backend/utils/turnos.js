export const HORA_INICIO = { Matutino: 6, Vespertino: 14, Nocturno: 22 };

export const inicioTurno = (turno, ahora = new Date()) => {
  const hora = HORA_INICIO[turno] ?? 0;
  const inicio = new Date(ahora);
  inicio.setHours(hora, 0, 0, 0);
  if (inicio > ahora) inicio.setDate(inicio.getDate() - 1);
  return inicio;
};
