// Cena da tela Hoje: a lagoa da axolote. O céu acompanha a hora do aparelho.
import { mascote } from './mascote.js';
export const LUZES = ['manha', 'tarde', 'noite'];
const DIZ = { manha: 'De manhã', tarde: 'De tarde', noite: 'De noite' };
let teste = null; // luz escolhida no teste escondido; vale só até fechar o app
export const luzDaHora = (h = new Date().getHours()) => h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
export const luz = () => teste || luzDaHora();
const nuvem = (x, y, s, o) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M0 20C-14 20-16 4-3 2C0-12 22-12 25 1C39-1 43 20 28 20Z" fill="#fff"/>`;
const estrela = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10C2-3 3-2 10 0C3 2 2 3 0 10C-2 3-3 2-10 0C-3-2-2-3 0-10Z"/>`;
const ceu = (id, dentro) => `<g class="ceu ${id}"><rect width="360" height="300" fill="url(#c-${id})"/>${dentro}</g>`;
const grad = (id, a, b, c) => `<linearGradient id="c-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".75" stop-color="${c}"/></linearGradient>`;
const folha = (x, y, s, cor, luzCor) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="5" rx="40" ry="11" fill="#176B4F" opacity=".5"/><path d="M0 0L34-7C44 0 38 11 0 11C-46 11-46-11 0-11C8-11 16-10 22-9Z" fill="${cor}"/><path d="M0 0L-26-4M0 0L-20 6M0 0L4 8" stroke="${luzCor}" stroke-width="1.500" stroke-linecap="round" fill="none"/></g>`;
const taboa = (x, h, i) => `<path d="M${x} 300Q${x + i} ${300 - h / 2} ${x + i} ${300 - h}" stroke="#1F8C68" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${x + i} ${300 - h - 4}V${300 - h - 26}" stroke="#A3591A" stroke-width="9" stroke-linecap="round"/>`;
const capim = (x, h, i) => `<path d="M${x - 5} 300Q${x} ${300 - h * .6} ${x + i} ${300 - h}Q${x + 6} ${300 - h * .5} ${x + 6} 300Z" fill="#35B58A"/>`;
const PAISAGEM = `<svg class="paisagem" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${grad('manha', '#CDBDFB', '#FFE1EC', '#FFF1D2')}${grad('tarde', '#8E79EA', '#FFB3CE', '#FFD9A0')}${grad('noite', '#33244F', '#4B36B4', '#7D68E2')}<linearGradient id="c-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B2F7"/><stop offset="1" stop-color="#8E79EA"/></linearGradient></defs>
${ceu('manha', `<circle cx="66" cy="116" r="38" fill="#FFF7E3" opacity=".7"/><circle cx="66" cy="116" r="25" fill="#FFD25E"/>${nuvem(262, 66, 1.3, .95)}${nuvem(20, 44, .8, .8)}`)}
${ceu('tarde', `<circle cx="300" cy="150" r="50" fill="#FFE9C2" opacity=".55"/><circle cx="300" cy="150" r="33" fill="#FF8A3D"/>${nuvem(34, 78, 1.2, .6)}${nuvem(236, 40, .8, .5)}`)}
${ceu('noite', '')}
<path d="M0 196C44 150 96 152 138 186C182 146 246 138 292 176C318 160 342 162 360 170V300H0Z" fill="#A894EC"/><path d="M0 214C60 182 120 196 176 210C236 188 306 190 360 208V300H0Z" fill="#7D68E2"/>
<rect y="220" width="360" height="80" fill="url(#c-agua)"/><path d="M24 236H74M282 232H336M8 262H40M318 268H352M96 288H130M236 290H262" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
${folha(52, 252, .75, '#35B58A', '#D6F3E6')}${folha(312, 250, .7, '#35B58A', '#D6F3E6')}${folha(180, 268, 2.5, '#35B58A', '#8FDCC0')}
<g transform="translate(306 242)"><path d="M0 0C-20-2-24-14-20-16C-12-16-4-10 0 0C-10-12-8-24 0-28C8-24 10-12 0 0C4-10 12-16 20-16C24-14 20-2 0 0Z" fill="#F0659D"/><path d="M0 0C-5-8-4-15 0-19C4-15 5-8 0 0Z" fill="#FFB3CE"/></g>
${capim(18, 74, -8)}${capim(34, 52, 8)}${taboa(26, 96, 4)}${capim(344, 70, 8)}${capim(328, 46, -8)}${taboa(338, 88, -4)}
<rect class="escuro" width="360" height="300" fill="#33244F"/><g class="ceu noite"><circle cx="70" cy="66" r="42" fill="#FFEDB8" opacity=".14"/><path d="M78 40A27 27 0 1 0 96 78A22 22 0 0 1 78 40Z" fill="#FFEDB8"/><g fill="#fff">${[[150, 34, .5], [36, 132, .45], [304, 54, .8], [246, 28, .4], [336, 110, .5], [122, 20, .35], [20, 28, .5]].map(q => estrela(...q)).join('')}</g></g></svg>`;
export const cena = pose => `<div class="cena" data-luz="${luz()}" role="img" aria-label="${DIZ[luz()]}, na lagoa">${PAISAGEM}<div class="quem acordada">${mascote(pose, 'respira')}</div><div class="quem dormindo">${mascote('dorme', 'respira')}</div></div>`;
export function acender() { const c = document.querySelector('.cena'); if (c && c.dataset.luz !== luz()) { c.dataset.luz = luz(); c.setAttribute('aria-label', DIZ[luz()] + ', na lagoa'); } }
setInterval(acender, 30000); document.addEventListener('visibilitychange', acender);
// Teste escondido: cinco toques na data trocam manhã, tarde e noite, e depois volta a valer a hora.
let toques = 0, quando = 0;
export function tocarData() {
  const t = Date.now(); toques = t - quando < 700 ? toques + 1 : 1; quando = t; if (toques < 5) return; toques = 0;
  const l = LUZES.filter(x => x !== luzDaHora()); teste = teste === null ? l[0] : teste === l[0] ? l[1] : null; acender();
}
