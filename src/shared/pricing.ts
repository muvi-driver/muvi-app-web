export function tarifaPorFranja(date: Date, tz = "America/Argentina/Salta") {
  const dow = date.getDay(); // 0=Domingo
  const h = date.getHours();
  const isDay = h >= 6 && h < 18;
  const isLJ = dow >= 1 && dow <= 4;
  if (isLJ && isDay) return 600;
  if (isLJ && !isDay) return 700;
  if (!isLJ && isDay) return 700;
  return 870;
}

export function calcularTarifa(km: number, startAt: Date, recargosEventos: Array<"delay"|"stop"> = []) {
  const tarifa = tarifaPorFranja(startAt);
  const kmR = Math.ceil(km);
  const subtotal = kmR * tarifa;
  const plus9 = subtotal * 0.09;
  const minus9 = subtotal * 0.09;
  const totalPasajero = subtotal + plus9;
  const totalConductor = subtotal - minus9;
  const recargos = recargosEventos.length * 3500;
  return {
    km: kmR,
    tarifaKm: tarifa,
    subtotalBase: subtotal,
    totalPasajero,
    totalConductor,
    anticipo: totalPasajero * 0.5,
    saldo: totalPasajero * 0.5 + recargos,
    recargos
  };
}
