// Objetos da série de programação.
// Armario: o array como um armário de gavetas numeradas (índice à esquerda, valor à direita).
//   <Armario gavetas={5} valores={['7','8','10','6','9']} abertas={[0, 1]} destaque={0} nome="notas" />
//   `abertas[i]` 0–1 puxa a gaveta i para frente; `destaque` acende uma gaveta; `fantasma` desenha uma gaveta
//   que NÃO existe (tracejada, vermelha) logo abaixo, para o erro de índice; `valores[i] = null` = vazia.
import React, {useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace} from 'three';
import {FONTE} from '../fontes';
import {COR} from '../tema';
import type {PropsTransformacao} from './Animado';

const texturaGaveta = (indice: string, valor: string | null, cor: string, aceso: boolean, fantasma: boolean): CanvasTexture | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 136;
  const g = c.getContext('2d')!;
  g.fillStyle = fantasma ? 'rgba(60,10,16,0.92)' : aceso ? '#3a2a10' : '#1d2236';
  g.fillRect(0, 0, 512, 136);
  g.strokeStyle = fantasma ? COR.vermelho : aceso ? cor : 'rgba(255,255,255,0.22)';
  g.lineWidth = 8;
  if (fantasma) g.setLineDash([22, 14]);
  g.strokeRect(6, 6, 500, 124);
  g.setLineDash([]);
  // tag do índice
  g.fillStyle = fantasma ? COR.vermelho : cor;
  g.beginPath(); g.roundRect(22, 26, 120, 84, 18); g.fill();
  g.fillStyle = '#0b0d18';
  g.font = `900 58px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(indice, 82, 70);
  // puxador
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(196, 58, 90, 20, 10); g.fill();
  if (valor !== null) { g.fillStyle = '#ffffff'; g.font = `900 72px ${FONTE}`; g.textAlign = 'right'; g.fillText(valor, 478, 72); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
};

const texturaNome = (nome: string, cor: string): CanvasTexture | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 512; c.height = 112;
  const g = c.getContext('2d')!;
  g.fillStyle = cor; g.beginPath(); g.roundRect(4, 4, 504, 104, 30); g.fill();
  g.fillStyle = '#0b0d18'; g.font = `900 62px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nome, 256, 58);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
};

const Gaveta: React.FC<{y: number; indice: string; valor: string | null; cor: string; aceso: boolean; fantasma?: boolean; aberta: number}> = ({y, indice, valor, cor, aceso, fantasma = false, aberta}) => {
  const tex = useMemo(() => texturaGaveta(indice, valor, cor, aceso, fantasma), [indice, valor, cor, aceso, fantasma]);
  const z = 0.32 + aberta * 0.55;
  return (
    <group position={[0, y, 0]}>
      {/* caixa da gaveta (aparece quando abre) */}
      <mesh position={[0, 0, z - 0.3]}>
        <boxGeometry args={[1.56, 0.36, 0.58]} />
        <meshStandardMaterial color={fantasma ? '#40121a' : '#2a3048'} flatShading transparent={fantasma} opacity={fantasma ? 0.55 : 1} />
      </mesh>
      {/* frente com índice e valor */}
      <mesh position={[0, 0, z + 0.006]}>
        <planeGeometry args={[1.56, 0.41]} />
        {tex ? <meshBasicMaterial map={tex} toneMapped={false} transparent={fantasma} opacity={fantasma ? 0.9 : 1} /> : <meshBasicMaterial color="#1d2236" />}
      </mesh>
    </group>
  );
};

export const Armario: React.FC<PropsTransformacao & {
  gavetas?: number; valores?: (string | null)[]; abertas?: number[]; destaque?: number | null; nome?: string; cor?: string; fantasma?: number;
}> = ({gavetas = 5, valores = [], abertas = [], destaque = null, nome, cor = COR.destaque, fantasma = 0, posicao, rotacao, escala = 1}) => {
  const passo = 0.46, altura = gavetas * passo + 0.14;
  const texNome = useMemo(() => (nome ? texturaNome(nome, cor) : null), [nome, cor]);
  return (
    <group position={posicao} rotation={rotacao} scale={escala}>
      {/* corpo: laterais, fundo, topo e base (sem frente, para as gavetas aparecerem) */}
      <mesh position={[0, altura / 2, -0.02]}><boxGeometry args={[1.78, altura, 0.62]} /><meshStandardMaterial color="#141829" flatShading /></mesh>
      <mesh position={[0, altura + 0.04, 0.02]}><boxGeometry args={[1.9, 0.09, 0.72]} /><meshStandardMaterial color={cor} flatShading emissive={cor} emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, -0.02, 0.02]}><boxGeometry args={[1.9, 0.07, 0.72]} /><meshStandardMaterial color="#0d1020" flatShading /></mesh>
      {Array.from({length: gavetas}, (_, i) => (
        <Gaveta key={i} y={altura - 0.07 - passo / 2 - i * passo} indice={String(i)} valor={valores[i] ?? null} cor={cor} aceso={destaque === i} aberta={abertas[i] ?? 0} />
      ))}
      {fantasma > 0 ? (
        <group scale={[1, 1, 1]}>
          <Gaveta y={-0.07 - passo / 2} indice={String(gavetas)} valor="?" cor={cor} aceso={false} fantasma aberta={0.35 * fantasma} />
        </group>
      ) : null}
      {texNome ? (
        <mesh position={[0, altura + 0.3, 0.1]}>
          <planeGeometry args={[1.25, 0.27]} />
          <meshBasicMaterial map={texNome} toneMapped={false} transparent />
        </mesh>
      ) : null}
    </group>
  );
};
