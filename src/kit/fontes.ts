import {continueRender, delayRender, staticFile} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';

// Por padrão, Montserrat vem do Google Fonts (precisa de internet no render).
// Com FONTE_LOCAL=1 no ambiente, usa os arquivos em public/fontes/ (sem internet).
const LOCAL = process.env.FONTE_LOCAL === '1';

let familia = 'Montserrat';
if (LOCAL) {
  if (typeof document !== 'undefined') {
    const espera = delayRender('Fonte Montserrat local');
    const faces = (['600', '800', '900'] as const).flatMap((peso) =>
      (['latin', 'latin-ext'] as const).map(
        (sub) => new FontFace('Montserrat', `url(${staticFile(`fontes/montserrat-${sub}-${peso}-normal.woff2`)}) format('woff2')`, {weight: peso}),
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
