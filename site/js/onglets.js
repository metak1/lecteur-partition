// Sections communes aux pages Apprendre et Technique
const T = [['lecture', 'apprendre.html', 'Lecture'], ['technique', 'technique.html', 'Technique'], ['oreille', 'apprendre.html#oreille', 'Oreille'], ['progres', 'apprendre.html#progres', 'Progrès']];
export const onglets = ici => `<nav class="onglets" aria-label="Sections">${T.map(([k, u, t]) => `<a href="${u}"${k === ici ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
