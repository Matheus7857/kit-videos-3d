import {continueRender, delayRender, staticFile} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';

// Por padrão, Montserrat vem do Google Fonts (precisa de internet no render).
// Com FONTE_LOCAL=1 no ambiente, usa os arquivos em public/fontes/ (sem internet).
const LOCAL = process.env.FONTE_LOCAL === '1';

const FAIXAS = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
} as const;

let familia = 'Montserrat';
if (LOCAL) {
  if (typeof document !== 'undefined') {
    const espera = delayRender('Fonte Montserrat local');
    const faces = (['600', '800', '900'] as const).flatMap((peso) =>
      (['latin', 'latin-ext'] as const).map(
        // unicodeRange obrigatório: sem ele as duas faces (latin e latin-ext) disputam os mesmos caracteres e
        // cada aba do render pode escolher uma diferente (texto muda de largura entre quadros = flicker).
        (sub) => new FontFace('Montserrat', `url(${staticFile(`fontes/montserrat-${sub}-${peso}-normal.woff2`)}) format('woff2')`, {weight: peso, unicodeRange: FAIXAS[sub]}),
      ),
    );
    Promise.all(faces.map((f) => f.load().then((ok) => document.fonts.add(ok))))
      .then(() => continueRender(espera))
      .catch((e) => { console.error(e); continueRender(espera); });
  }
} else {
  familia = loadFont('normal', {weights: ['600', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
}

export const FONTE = familia;

// Fonte de código (editor Java da série): JetBrains Mono, sempre dos arquivos em public/fontes/
// (funciona com e sem internet). Ligaduras desligadas no componente Codigo: <=, == e != aparecem como se digita.
export const FONTE_CODIGO = 'JetBrains Mono';
if (typeof document !== 'undefined') {
  const esperaMono = delayRender('Fonte JetBrains Mono');
  const facesMono = (['700', '800'] as const).map(
    (peso) => new FontFace(FONTE_CODIGO, `url(${staticFile(`fontes/jetbrains-mono-latin-${peso}-normal.woff2`)}) format('woff2')`, {weight: peso}),
  );
  Promise.all(facesMono.map((f) => f.load().then((ok) => document.fonts.add(ok))))
    .then(() => continueRender(esperaMono))
    .catch((e) => { console.error(e); continueRender(esperaMono); });
}
