const hours = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
export const counts = new Intl.NumberFormat("fr-FR");

/** Hours, or minutes while the total is under an hour (early collections hold seconds, not hours). */
export function formatHours(value: number) {
  if (value > 0 && value < 1) {
    const minutes = Math.round(value * 60);
    return minutes < 1 ? "moins d’1 min" : `${minutes} min`;
  }
  return `${hours.format(value)} h`;
}
