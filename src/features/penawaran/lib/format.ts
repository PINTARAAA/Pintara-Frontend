export const formatKm = (km: number) =>
  `${km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`
