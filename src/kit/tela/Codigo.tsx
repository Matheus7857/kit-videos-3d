// Editor de código 2D (série de programação): janela escura, destaque de sintaxe Java, linhas sendo
// DIGITADAS no tempo da fala, cursor piscando, no máximo `maxLinhas` visíveis (rola sozinho).
// Ligaduras desligadas: <=, >=, == e != aparecem exatamente como se digita.
//
// <Codigo y={260} linhas={[
//   {texto: 'int[] notas = new int[5];', entrada: quando('int'), duracao: quando('cinco') - quando('int')},
// ]} foco={0} realces={[{linha: 0, de: 0, ate: 5, cor: COR.destaque}]} />
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useNoCarrossel} from '../../video/contexto';
import {entrar} from '../animacao';
import {FONTE, FONTE_CODIGO} from '../fontes';
import {COR} from '../tema';

export const COR_CODIGO = {
  palavraChave: '#c792ea', tipo: '#ffcb6b', texto: '#eeffff', string: '#c3e88d', numero: '#f78c6c',
  metodo: '#82aaff', pontuacao: '#89ddff', comentario: '#7f88b0', booleano: '#ff9cac',
} as const;
const PALAVRAS = new Set(['public', 'class', 'static', 'void', 'final', 'int', 'double', 'boolean', 'char', 'new', 'return', 'if', 'else', 'for', 'while', 'do', 'break', 'continue']);
const TIPOS = new Set(['String', 'System', 'Main', 'Math']);

type Token = {texto: string; cor: string};
export const tokensJava = (linha: string): Token[] => {
  const ci = linha.indexOf('//');
  const codigo = ci >= 0 ? linha.slice(0, ci) : linha;
  const out: Token[] = [];
  const re = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|\s+|.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(codigo))) {
    const s = m[0];
    let cor: string = COR_CODIGO.texto;
    if (s[0] === '"' || s[0] === "'") cor = COR_CODIGO.string;
    else if (/^\d/.test(s)) cor = COR_CODIGO.numero;
    else if (s === 'true' || s === 'false') cor = COR_CODIGO.booleano;
    else if (PALAVRAS.has(s)) cor = COR_CODIGO.palavraChave;
    else if (TIPOS.has(s)) cor = COR_CODIGO.tipo;
    else if (/^[A-Za-z_]/.test(s) && codigo[m.index + s.length] === '(') cor = COR_CODIGO.metodo;
    else if (/^[(){}[\];.=,<>+\-*/:!]$/.test(s)) cor = COR_CODIGO.pontuacao;
    out.push({texto: s, cor});
  }
  if (ci >= 0) out.push({texto: linha.slice(ci), cor: COR_CODIGO.comentario});
  return out;
};

export type LinhaCodigo = {
  texto: string;
  // Quadro (da cena) em que começa a ser digitada. Sem valor: já está escrita.
  entrada?: number;
  // Quadros para digitar a linha inteira (padrão 18).
  duracao?: number;
  // Número mostrado na margem (padrão: posição + 1).
  numero?: number;
  // Linha errada: fundo vermelho.
  erro?: boolean;
};
export type RealceCodigo = {linha: number; de: number; ate: number; cor?: string; entrada?: number};

export const Codigo: React.FC<{
  linhas: LinhaCodigo[];
  y?: number;
  x?: number;
  largura?: number;
  tamanho?: number;
  titulo?: string;
  maxLinhas?: number;
  // Índice da linha em destaque (barra lateral + fundo).
  foco?: number | null;
  realces?: RealceCodigo[];
  entrada?: number;
  cursor?: boolean;
}> = ({linhas, y = 260, x = 540, largura = 980, tamanho = 36, titulo = 'Main.java', maxLinhas = 6, foco = null, realces = [], entrada = 0, cursor = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const noCarrossel = useNoCarrossel();
  const fator = entrar(frame, fps, entrada);
  if (noCarrossel || frame < entrada || fator <= 0.001) return null;
  const visiveis = linhas.map((l, i) => ({...l, i})).filter((l) => l.entrada === undefined || frame >= l.entrada);
  const mostradas = visiveis.slice(Math.max(0, visiveis.length - maxLinhas));
  const alturaLinha = Math.round(tamanho * 1.55);
  const ultima = mostradas[mostradas.length - 1];
  const piscando = Math.floor(frame / (fps * 0.45)) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: x - largura / 2, top: y, width: largura, transform: `scale(${0.94 + 0.06 * fator})`, opacity: fator, transformOrigin: '50% 0%',
      background: '#151826', borderRadius: 26, border: '3px solid rgba(130,170,255,.28)', boxShadow: '0 30px 80px rgba(0,0,0,.55)', overflow: 'hidden'}}>
      <div style={{height: 58, background: '#0f1120', display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px'}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
        <div style={{marginLeft: 20, padding: '6px 22px', borderRadius: 12, background: '#151826', color: '#cfd6ea', fontFamily: FONTE, fontWeight: 800, fontSize: 24}}>{titulo}</div>
      </div>
      <div style={{padding: '18px 0 22px'}}>
        {mostradas.map((l) => {
          const n = l.entrada === undefined ? l.texto.length : Math.min(l.texto.length, Math.floor((l.texto.length * Math.max(0, frame - l.entrada)) / Math.max(1, l.duracao ?? 18)));
          const digitando = n < l.texto.length;
          let pos = 0;
          const pedacos: React.ReactNode[] = [];
          for (const [k, tk] of tokensJava(l.texto).entries()) {
            for (const [j, ch] of [...tk.texto].entries()) {
              if (pos >= n) break;
              const r = realces.find((rr) => rr.linha === l.i && pos >= rr.de && pos < rr.ate && frame >= (rr.entrada ?? 0));
              pedacos.push(<span key={`${k}-${j}`} style={r ? {color: '#fff', background: `${r.cor ?? COR.destaque}55`, borderRadius: 4} : {color: tk.cor}}>{ch}</span>);
              pos++;
            }
          }
          const emFoco = foco === l.i;
          return (
            <div key={l.i} style={{display: 'flex', alignItems: 'center', height: alturaLinha, background: l.erro ? 'rgba(255,74,74,.18)' : emFoco ? 'rgba(130,170,255,.13)' : 'transparent', borderLeft: `7px solid ${l.erro ? COR.vermelho : emFoco ? COR.destaque : 'transparent'}`}}>
              <div style={{width: 64, textAlign: 'right', paddingRight: 18, color: '#4b5270', fontFamily: FONTE_CODIGO, fontWeight: 700, fontSize: tamanho * 0.7}}>{l.numero ?? l.i + 1}</div>
              <div style={{fontFamily: FONTE_CODIGO, fontWeight: 800, fontSize: tamanho, whiteSpace: 'pre', fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
                {pedacos}
                {cursor && (digitando || l === ultima) && piscando ? <span style={{display: 'inline-block', width: tamanho * 0.12, height: tamanho * 1.1, background: '#ffcc00', verticalAlign: 'middle', marginLeft: 2}} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Terminal com a saída do programa (linhas surgem no quadro `entrada` de cada uma).
export const Terminal: React.FC<{linhas: {texto: string; entrada?: number; cor?: string}[]; y?: number; x?: number; largura?: number; tamanho?: number; entrada?: number; maxLinhas?: number}> = ({linhas, y = 700, x = 540, largura = 900, tamanho = 40, entrada = 0, maxLinhas = 99}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const noCarrossel = useNoCarrossel();
  const fator = entrar(frame, fps, entrada);
  if (noCarrossel || frame < entrada || fator <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - largura / 2, top: y, width: largura, opacity: fator, background: '#06080f', borderRadius: 22, border: '3px solid rgba(74,222,128,.35)', padding: '14px 30px 20px', boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
      <div style={{color: '#8a93b0', fontFamily: FONTE, fontWeight: 800, fontSize: 22, marginBottom: 8}}>TERMINAL</div>
      {linhas.filter((l) => frame >= (l.entrada ?? 0)).slice(-maxLinhas).map((l, i) => (
        <div key={i} style={{fontFamily: FONTE_CODIGO, fontWeight: 800, fontSize: tamanho, color: l.cor ?? COR.verde, whiteSpace: 'pre', fontVariantLigatures: 'none', lineHeight: 1.4}}>{l.texto}</div>
      ))}
    </div>
  );
};
