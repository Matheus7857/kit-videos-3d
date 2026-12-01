// Motor de cenas da série "Como funciona por dentro": cada cena é descrita por dados (títulos, código, terminal e
// um visual: camadas, diagrama de sequência, nós ligados, boneco, lista ou comparação), com os tempos presos às
// palavras da narração. Layout automático nas faixas seguras (código no topo, 3D no meio, legenda livre).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Boneco, Codigo, COR, FONTE, Palco, progresso, Rotulo, Som, Terminal, useCena, useNaCapa, type Cenas, type RealceCodigo} from '../kit';
import {Bloco, camFaixa, Checklist, CORES, Ligacao, Siga} from './comum';

export type T = string | number; // palavra da fala (ou trecho) ou fração da cena (0–1)
type Txt = [string, T, string?]; // texto, quando, cor
type Pose = 'parado' | 'acenando' | 'apontando' | 'pensando' | 'surpreso' | 'comemorando' | 'andando' | 'correndo' | 'olhandoCima' | 'explicando' | 'deOmbros';
type SomTipo = 'surgir' | 'texto' | 'luz' | 'mergulho' | 'revelar' | 'pergunta' | 'brilho' | 'ideia';

export type Visual =
  | {tipo: 'camadas'; itens: Txt[]; largura?: number; apagar?: [number, T][]}
  | {tipo: 'fluxo'; atores: [string, string]; msgs: [0 | 1, string, T, string?][]; perdida?: number}
  | {tipo: 'nos'; nos: [string, string, number, number, T, string?, number?][]; arestas?: [string, string, T, boolean?, string?][]; acesos?: [string, T][]; apagados?: [string, T][]}
  | {tipo: 'boneco'; poses: [Pose, T][]}
  | {tipo: 'lista'; itens: [string, T][]}
  | {tipo: 'comparar'; esq: [string, [string, T][], string?]; dir: [string, [string, T][], string?]};

export type SpecCena = {
  titulo?: Txt; sub?: Txt; baixo?: Txt;
  codigo?: {linhas: string[]; em?: T; passo?: number; tamanho?: number; n0?: number; realces?: [number, string, T, string?][]; estatico?: boolean};
  terminal?: {linhas: Txt[]; tamanho?: number};
  visual?: Visual;
  som?: [SomTipo, T];
  siga?: T;
};

const useTempo = () => {
  const {quando, duracao} = useCena();
  const faltando: string[] = [];
  const t = (x: T | undefined): number => {
    if (x === undefined) return 0;
    if (typeof x === 'number') return Math.round(x * duracao);
    try { return quando(x); } catch { faltando.push(x); return Math.round(duracao * 0.5); }
  };
  return {t, faltando, duracao};
};

const corTxt = (c?: string) => (c === COR.verde || c === '#f2c94c' || c === CORES[1] ? '#0b0d18' : c === COR.vermelho ? '#ffffff' : undefined);

// ---------- visuais 3D ----------

const Camadas: React.FC<{v: Extract<Visual, {tipo: 'camadas'}>; t: (x: T) => number}> = ({v, t}) => {
  const frame = useCurrentFrame();
  const n = v.itens.length, w = v.largura ?? 2.6;
  const ems = v.itens.map((it) => t(it[1]));
  const ultimo = ems.reduce((a, e, k) => (frame >= e ? k : a), -1);
  return (
    <group>
      {v.itens.map(([texto, , cor], k) => {
        const p = progresso(frame, ems[k], ems[k] + 10);
        if (p <= 0.01) return null;
        const apagado = (v.apagar ?? []).some(([i, q]) => i === k && frame >= t(q));
        return (
          <group key={k} position={[0, (n - 1 - k) * 0.5 + 0.25 + (1 - p) * 0.4, 0]} scale={[1, p, 1]}>
            <Bloco texto={texto} cor={apagado ? '#3a3655' : cor ?? CORES[k % CORES.length]} tamanho={[w, 0.42, 0.4]} brilho={k === ultimo ? 1 : 0} />
          </group>
        );
      })}
    </group>
  );
};

const Fluxo: React.FC<{v: Extract<Visual, {tipo: 'fluxo'}>; t: (x: T) => number; H: number}> = ({v, t, H}) => {
  const frame = useCurrentFrame();
  const X = 1.12;
  return (
    <group>
      {v.atores.map((a, k) => (
        <group key={a}>
          <Bloco texto={a} cor={k === 0 ? CORES[0] : CORES[4]} posicao={[k === 0 ? -X : X, H - 0.22, 0]} tamanho={[1.2, 0.4, 0.3]} />
          <mesh position={[k === 0 ? -X : X, (H - 0.45) / 2, -0.05]}><boxGeometry args={[0.03, H - 0.45, 0.03]} /><meshBasicMaterial color="#5a5677" /></mesh>
        </group>
      ))}
      {v.msgs.map(([de, texto, q, cor], i) => {
        const e = t(q);
        const p = progresso(frame, e - 4, e + 10);
        if (p <= 0.01) return null;
        const y = H - 0.75 - i * 0.5;
        const x0 = de === 0 ? -X + 0.05 : X - 0.05, x1 = de === 0 ? X - 0.12 : -X + 0.12;
        const perdida = v.perdida === i;
        return (
          <group key={i}>
            <Ligacao de={[x0, y, 0.1]} para={[perdida ? x0 + (x1 - x0) * 0.55 : x1, y, 0.1]} progresso={p} seta={!perdida} cor={cor ?? COR.destaque} espessura={0.03} />
            {perdida && p > 0.9 ? <Bloco texto="✗" cor={COR.vermelho} posicao={[x0 + (x1 - x0) * 0.6, y, 0.12]} tamanho={[0.22, 0.22, 0.05]} /> : null}
            <Bloco texto={texto} cor="#e8e6f0" posicao={[0, y + 0.2, 0.05]} tamanho={[Math.min(2.0, 0.4 + texto.length * 0.09), 0.26, 0.02]} escala={p} />
          </group>
        );
      })}
    </group>
  );
};

const Nos: React.FC<{v: Extract<Visual, {tipo: 'nos'}>; t: (x: T) => number; cx: number}> = ({v, t, cx}) => {
  const frame = useCurrentFrame();
  const pos: Record<string, [number, number, number]> = {};
  v.nos.forEach(([id, , x, y]) => { pos[id] = [x - cx, y, 0]; });
  const aceso = (id: string) => (v.acesos ?? []).some(([i, q]) => i === id && frame >= t(q));
  const apagado = (id: string) => (v.apagados ?? []).some(([i, q]) => i === id && frame >= t(q));
  return (
    <group>
      {(v.arestas ?? []).map(([a, b, q, seta, cor], k) => {
        const e = t(q);
        const largA = (v.nos.find((n) => n[0] === a)?.[6] ?? 1.0) / 2, largB = (v.nos.find((n) => n[0] === b)?.[6] ?? 1.0) / 2;
        const A = pos[a], B = pos[b];
        if (!A || !B) return null;
        const horizontal = Math.abs(A[0] - B[0]) > Math.abs(A[1] - B[1]);
        const rec = horizontal ? Math.max(largA, largB) * 0.9 : 0.22;
        return <Ligacao key={k} de={A} para={B} recuo={rec} progresso={progresso(frame, e, e + 10)} seta={seta} cor={cor ?? '#c9c6e0'} />;
      })}
      {v.nos.map(([id, texto, , , q, cor, w]) => {
        const e = t(q);
        const p = progresso(frame, e, e + 10);
        if (p <= 0.01) return null;
        return (
          <group key={id} position={pos[id]} scale={p}>
            <Bloco texto={texto} cor={apagado(id) ? '#3a3655' : cor ?? CORES[0]} tamanho={[w ?? 1.0, 0.36, 0.3]} brilho={aceso(id) ? 1 : 0} />
          </group>
        );
      })}
    </group>
  );
};

// ---------- cena ----------

export const CenaPD: React.FC<{s: SpecCena}> = ({s}) => {
  const frame = useCurrentFrame();
  const naCapa = useNaCapa();
  const {t, faltando} = useTempo();
  // layout vertical
  let y = 250;
  const c = s.codigo;
  const nLin = c ? Math.min(c.linhas.length, 9) : 0;
  const tamCod = c?.tamanho ?? 30;
  if (c) y = 255 + 84 + nLin * tamCod * 1.45 + 24;
  const yTit = y + 50; if (s.titulo) y += 112;
  const ySub = y + 50; if (s.sub) y += 112;
  let yLista = y + 10;
  if (s.visual?.tipo === 'lista') y += s.visual.itens.length * 112 + 20;
  if (s.visual?.tipo === 'comparar') y += 120 + Math.max(s.visual.esq[1].length, s.visual.dir[1].length) * 78 + 40;
  const tamTerm = s.terminal?.tamanho ?? 30;
  const yTerm = y + 10;
  if (s.terminal) y += 70 + s.terminal.linhas.length * tamTerm * 1.45 + 30;
  const topo = Math.min(y + 30, 1000) - (naCapa ? 80 : 0), base = naCapa ? 1000 : s.baixo ? 1110 : 1170;

  // enquadramento do 3D
  let cam: any = camFaixa(1.6, topo, base);
  let conteudo: React.ReactNode = null;
  // enquanto o diagrama ainda não entrou, o personagem segura a cena (nunca tela só com legenda)
  let primeiro = 0, hBoneco = 0;
  const v = s.visual;
  const ajusta = (w: number, h: number) => Math.max(h, ((base - topo) * w) / 860);
  if (v?.tipo === 'camadas') {
    const H = ajusta(v.largura ?? 2.6, v.itens.length * 0.5 + 0.1);
    cam = camFaixa(H, topo, base);
    conteudo = <Camadas v={v} t={t} />;
    primeiro = Math.min(...v.itens.map((it) => t(it[1]))); hBoneco = H;
  } else if (v?.tipo === 'fluxo') {
    const Hc = 0.5 + v.msgs.length * 0.5 + 0.35;
    cam = camFaixa(ajusta(3.9, Hc), topo, base);
    conteudo = <Fluxo v={v} t={t} H={Hc} />;
  } else if (v?.tipo === 'nos') {
    const xs = v.nos.map((n) => n[2]), ys = v.nos.map((n) => n[3]);
    const larg = Math.max(...v.nos.map((n) => n[6] ?? 1.0));
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const W = Math.max(...xs) - Math.min(...xs) + larg + 0.2, Hc = Math.max(...ys) + 0.35;
    cam = camFaixa(ajusta(W, Hc), topo, base);
    conteudo = <Nos v={v} t={t} cx={cx} />;
    primeiro = Math.min(...v.nos.map((n) => t(n[4]))); hBoneco = ajusta(W, Hc);
  } else if (v?.tipo === 'boneco' || !v || v.tipo === 'lista' || v.tipo === 'comparar') {
    const poses = v?.tipo === 'boneco' ? v.poses : [['explicando', 0] as [Pose, T]];
    const H = 2.05;
    cam = camFaixa(ajusta(1.2, H), Math.max(topo, base - 560), base);
    conteudo = <Boneco escala={1} poses={poses.map(([pose, q]) => ({quadro: t(q), pose}))} />;
  }

  const realces: RealceCodigo[] = (c?.realces ?? []).map(([linha, trecho, q, cor]) => {
    const de = c!.linhas[linha].indexOf(trecho);
    return {linha, de, ate: de + trecho.length, entrada: naCapa ? 0 : t(q), cor: cor ?? COR.destaque};
  });
  const t0 = c ? t(c.em ?? 0) : 0;
  const passo = c?.passo ?? 10;

  return (
    <>
      <Palco camera={cam}>
        {conteudo}
        {primeiro > 6 && !naCapa && frame < primeiro + 6 ? (
          <group scale={Math.min(1, (hBoneco * 0.85) / 2.05) * (1 - progresso(frame, primeiro - 6, primeiro + 6))}>
            <Boneco pose="explicando" />
          </group>
        ) : null}
      </Palco>
      {c ? (
        <Codigo y={255} tamanho={tamCod} maxLinhas={9} foco={null} realces={realces}
          linhas={c.linhas.map((texto, k) => ({texto, numero: (c.n0 ?? 1) + k, entrada: c.estatico || naCapa ? 0 : t0 + k * passo, duracao: c.estatico ? 1 : Math.max(2, passo - 2)}))} />
      ) : null}
      {s.titulo && !naCapa ? <Rotulo texto={s.titulo[0]} x={540} y={yTit} entrada={t(s.titulo[1])} cor={s.titulo[2]} corTexto={corTxt(s.titulo[2])} maiusculas={false} tamanho={46} /> : null}
      {s.sub && !naCapa ? <Rotulo texto={s.sub[0]} x={540} y={ySub} entrada={t(s.sub[1])} cor={s.sub[2] ?? COR.ciano} corTexto={corTxt(s.sub[2])} maiusculas={false} tamanho={38} /> : null}
      {v?.tipo === 'lista' ? <Checklist y={yLista} tamanho={38} itens={v.itens.map(([texto, q]) => ({texto, em: t(q)}))} /> : null}
      {v?.tipo === 'comparar' && !naCapa ? <Comparar v={v} t={t} y={yLista} /> : null}
      {s.terminal && !naCapa ? (
        <Terminal y={yTerm} largura={960} tamanho={tamTerm} entrada={t(s.terminal.linhas[0][1])} linhas={s.terminal.linhas.map(([texto, q, cor]) => ({texto, entrada: t(q), cor}))} />
      ) : null}
      {s.baixo && !naCapa ? <Rotulo texto={s.baixo[0]} x={540} y={1165} entrada={t(s.baixo[1])} cor={s.baixo[2]} corTexto={corTxt(s.baixo[2])} maiusculas={false} tamanho={42} /> : null}
      {s.som ? <Som tipo={s.som[0]} em={t(s.som[1])} /> : null}
      {s.siga !== undefined ? <Siga em={t(s.siga)} y={1150} /> : null}
      {faltando.length && !naCapa && frame >= 0 ? (
        <div style={{position: 'absolute', left: 20, top: 1500, padding: 10, background: 'red', color: 'white', fontFamily: FONTE, fontSize: 30}}>FALTA: {faltando.join(' | ')}</div>
      ) : null}
    </>
  );
};

const Comparar: React.FC<{v: Extract<Visual, {tipo: 'comparar'}>; t: (x: T) => number; y: number}> = ({v, t, y}) => {
  const frame = useCurrentFrame();
  const col = ([titulo, itens, cor]: [string, [string, T][], string?], x: number) => (
    <div style={{position: 'absolute', left: x, top: y, width: 450, display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{padding: '16px 20px', borderRadius: 24, background: cor ?? COR.destaque, color: '#0b0d18', fontFamily: FONTE, fontWeight: 900, fontSize: 40, textAlign: 'center'}}>{titulo}</div>
      {itens.map(([texto, q], k) => {
        const p = progresso(frame, t(q), t(q) + 10);
        return (
          <div key={k} style={{padding: '12px 18px', borderRadius: 18, background: 'rgba(10,8,24,.88)', border: '3px solid rgba(255,255,255,.18)', color: COR.texto,
            fontFamily: FONTE, fontWeight: 800, fontSize: 32, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>{texto}</div>
        );
      })}
    </div>
  );
  return <>{col(v.esq, 50)}{col(v.dir, 580)}</>;
};

export const montar = (specs: Record<string, SpecCena>): Cenas => {
  const out: Cenas = {};
  for (const [id, s] of Object.entries(specs)) out[id] = () => <CenaPD s={s} />;
  return out;
};
