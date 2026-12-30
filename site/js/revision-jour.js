// Numéro du jour local, commun à la révision, à la Technique et au suivi
export const jour = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
