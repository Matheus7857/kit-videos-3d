// Peças comuns da série de Java / estruturas de dados (usadas pelos cenas.tsx dos episódios).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COR, FONTE, progresso, useNaCapa, type LinhaCodigo, type RealceCodigo} from '../kit';

export const CODIGO_Y = 255;
const TG = Math.tan((38 / 2) * (Math.PI / 180));

// Câmera que encaixa um objeto de altura `h` (base em y=0) na faixa vertical [topo, base] da tela (px).
export const camFaixa = (h: number, topo: number, base: number, x = 0): any => {
  const V = (h * 1920) / (base - topo);
  const z = V / 2 / TG;
  const alvoY = h / 2 + (((topo + base) / 2 - 960) / 1920) * V;
  return {tipo: 'mover', de: {posicao: [x + 0.15, alvoY + 0.3, z + 0.5], alvo: [x, alvoY, 0]}, para: {posicao: [x - 0.1, alvoY + 0.25, z], alvo: [x, alvoY, 0]}};
};
export const pxX = (x: number, h: number, topo: number, base: number) => Math.round(540 + (x * (base - topo)) / h);
export const pxY = (y: number, h: number, topo: number, base: number) => Math.round((topo + base) / 2 - ((y - h / 2) * (base - topo)) / h);
export const rs = (linhas: string[], linha: number, trecho: string, entrada?: number, cor?: string): RealceCodigo => {
  const de = linhas[linha].indexOf(trecho);
  return {linha, de, ate: de + trecho.length, entrada, cor};
};
export const estatico = (l: string[], n0: number): LinhaCodigo[] => l.map((texto, k) => ({texto, numero: n0 + k}));
export const digitar = (l: string[], n0: number, t: number, passo = 10): LinhaCodigo[] =>
  l.map((texto, k) => ({texto, numero: n0 + k, entrada: t + k * passo, duracao: Math.max(2, passo - 2)}));
export const CORES = ['#3ec7e8', '#7bd389', '#ff4fa3', '#f2c94c', '#9b6bff', '#ff8a4c'];

const texturaDoTexto = (texto: string, cor: string, w = 512, h = 112, redondo = false) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, w, h);
  g.fillStyle = cor;
  if (redondo) { g.beginPath(); g.arc(w / 2, h / 2, Math.min(w, h) / 2 - 2, 0, Math.PI * 2); g.fill(); } else g.fillRect(0, 0, w, h);
  g.fillStyle = '#0b0d18';
  let tam = Math.round(h * 0.42);
  g.font = `800 ${tam}px ${FONTE}`;
  while (g.measureText(texto).width > w * 0.9 && tam > 14) { tam -= 2; g.font = `800 ${tam}px ${FONTE}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texto, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Bloco com texto na frente (centro na posição).
export const Bloco: React.FC<{texto: string; cor: string; posicao?: [number, number, number]; tamanho?: [number, number, number]; brilho?: number; escala?: number}> = ({texto, cor, posicao = [0, 0, 0], tamanho = [1.6, 0.34, 0.6], brilho = 0, escala = 1}) => {
  const [w, h, d] = tamanho;
  const tex = useMemo(() => texturaDoTexto(texto, cor, 512, Math.round((512 * h) / w)), [texto, cor, w, h]);
  return (
    <group position={posicao} scale={escala}>
      <mesh><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.15 + brilho * 0.5} flatShading /></mesh>
      <mesh position={[0, 0, d / 2 + 0.002]}><planeGeometry args={[w * 0.97, h * 0.94]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

// Nó redondo com texto (esfera achatada + disco com texto de frente).
export const NoRedondo: React.FC<{texto: string; cor: string; posicao: [number, number, number]; raio?: number; brilho?: number; apagado?: boolean}> = ({texto, cor, posicao, raio = 0.32, brilho = 0, apagado = false}) => {
  const c = apagado ? '#3a3655' : cor;
  const tex = useMemo(() => texturaDoTexto(texto, c, 256, 256, true), [texto, c]);
  return (
    <group position={posicao}>
      <mesh scale={[1, 1, 0.45]}><sphereGeometry args={[raio, 24, 16]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.15 + brilho * 0.6} /></mesh>
      <mesh position={[0, 0, raio * 0.46]}><planeGeometry args={[raio * 1.9, raio * 1.9]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};

// Ligação entre dois pontos (cilindro), com ponta de seta opcional; `progresso` 0–1 desenha do início ao fim.
export const Ligacao: React.FC<{de: [number, number, number]; para: [number, number, number]; cor?: string; progresso?: number; seta?: boolean; espessura?: number; recuo?: number}> = ({de, para, cor = '#c9c6e0', progresso: p = 1, seta = false, espessura = 0.035, recuo = 0}) => {
  const a = new THREE.Vector3(...de), b = new THREE.Vector3(...para);
  const dir = b.clone().sub(a);
  const L0 = dir.length();
  dir.normalize();
  const ini = a.clone().add(dir.clone().multiplyScalar(recuo));
  const L = Math.max(0.0001, (L0 - 2 * recuo) * p);
  const meio = ini.clone().add(dir.clone().multiplyScalar(L / 2));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  if (p <= 0.001) return null;
  const fim = ini.clone().add(dir.clone().multiplyScalar(L));
  return (
    <group>
      <mesh position={meio.toArray()} quaternion={q}><cylinderGeometry args={[espessura, espessura, L, 10]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.2} /></mesh>
      {seta ? <mesh position={fim.toArray()} quaternion={q}><coneGeometry args={[espessura * 3, espessura * 6, 14]} /><meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.2} /></mesh> : null}
    </group>
  );
};

export const Checklist: React.FC<{itens: {texto: string; em: number}[]; y?: number; tamanho?: number}> = ({itens, y = 268, tamanho = 42}) => {
  const frame = useCurrentFrame();
  if (useNaCapa()) return null;
  return (
    <div style={{position: 'absolute', left: 60, top: y, width: 960, display: 'flex', flexDirection: 'column', gap: 20}}>
      {itens.map((it, i) => {
        const k = progresso(frame, it.em, it.em + 10);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '18px 28px', borderRadius: 28, background: 'rgba(10,8,24,.88)',
            border: `4px solid ${k > 0.5 ? COR.destaque : 'rgba(255,255,255,.15)'}`, opacity: 0.25 + 0.75 * k, transform: `translateX(${(1 - k) * -60}px)`}}>
            <div style={{width: 58, height: 58, flex: 'none', borderRadius: 29, background: k > 0.5 ? COR.verde : 'rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#0b0d18', fontFamily: FONTE, fontWeight: 900, fontSize: 38}}>✓</div>
            <div style={{fontFamily: FONTE, fontWeight: 800, fontSize: tamanho, color: COR.texto}}>{it.texto}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Siga: React.FC<{em: number; y?: number}> = ({em, y = 1130}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < em) return null;
  return (
    <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1, (frame - em) / (fps * 0.25))})`, padding: '22px 46px', borderRadius: 60,
      background: COR.destaque, color: '#0b0d18', fontFamily: FONTE, fontWeight: 900, fontSize: 52, whiteSpace: 'nowrap'}}>SIGA @omatheus.dev1</div>
  );
};
