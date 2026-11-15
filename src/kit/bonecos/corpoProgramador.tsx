// Modelo "programador": personagem em blocos (estilo voxel) com fones, óculos, cabelo bagunçado,
// moletom preto com detalhes azuis e o símbolo </> no peito, calça com faixa e tênis de sola branca.
// Usa as mesmas articulações e poses do Boneco padrão: <Boneco modelo="programador" />.
import React from 'react';
import type {Vec3} from '../tema';
import type {Pose} from './poses';

export const CORES_PROGRAMADOR = {
  moletom: '#17141f',
  detalhe: '#2f7bff',
  calca: '#14121b',
  pele: '#f1c49c',
  cabelo: '#4a2b19',
  oculos: '#0e0d12',
  fone: '#1a1f3d',
  tenis: '#16141c',
  sola: '#eeeef4',
  olho: '#3a2414',
};

type Cores = typeof CORES_PROGRAMADOR;

const Bloco: React.FC<{
  posicao?: Vec3;
  rotacao?: Vec3;
  tamanho: Vec3;
  cor: string;
  brilho?: number;
  sombra?: boolean;
}> = ({posicao, rotacao, tamanho, cor, brilho = 0, sombra = true}) => (
  <mesh position={posicao} rotation={rotacao} castShadow={sombra} receiveShadow>
    <boxGeometry args={tamanho} />
    <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={brilho} flatShading roughness={0.7} metalness={0.02} />
  </mesh>
);

// Faixa azul que brilha um pouco (os detalhes "neon" do moletom).
const Faixa: React.FC<{posicao: Vec3; tamanho: Vec3; rotacao?: Vec3; cor: string}> = ({posicao, tamanho, rotacao, cor}) => (
  <Bloco posicao={posicao} rotacao={rotacao} tamanho={tamanho} cor={cor} brilho={0.55} sombra={false} />
);

// Mechas do cabelo: [x, y, z, rotX, rotZ, largura, altura, profundidade] em relação ao centro da cabeça.
const MECHAS: Array<[number, number, number, number, number, number, number, number]> = [
  [0, 0.47, 0, 0, 0, 0.5, 0.1, 0.5],
  [-0.13, 0.52, 0.12, 0.35, 0.3, 0.16, 0.12, 0.2],
  [0.02, 0.54, 0.14, 0.45, -0.15, 0.17, 0.13, 0.2],
  [0.15, 0.51, 0.1, 0.3, -0.45, 0.15, 0.12, 0.2],
  [-0.06, 0.55, -0.08, -0.2, 0.25, 0.18, 0.12, 0.22],
  [0.1, 0.54, -0.12, -0.35, -0.25, 0.16, 0.12, 0.2],
  // franja caindo na testa
  [-0.12, 0.4, 0.22, 0.25, 0.15, 0.15, 0.1, 0.07],
  [0.03, 0.41, 0.225, 0.2, -0.1, 0.14, 0.11, 0.07],
  [0.16, 0.39, 0.215, 0.2, -0.3, 0.12, 0.09, 0.07],
  // laterais e nuca
  [-0.235, 0.36, -0.02, 0, 0, 0.05, 0.2, 0.4],
  [0.235, 0.36, -0.02, 0, 0, 0.05, 0.2, 0.4],
  [0, 0.3, -0.235, 0, 0, 0.46, 0.34, 0.05],
];

export const corpoProgramador = ({
  p,
  cores,
  olhoY,
  boca,
}: {
  p: Pose;
  cores: Cores;
  olhoY: number;
  boca: number;
}) => {
  const c = cores;

  const braco = (lado: 1 | -1, rot: Vec3, cotovelo: Vec3) => (
    <group position={[0.33 * lado, 0.52, 0]} rotation={rot}>
      <Bloco posicao={[0, -0.14, 0]} tamanho={[0.16, 0.36, 0.17]} cor={c.moletom} />
      <Faixa posicao={[0.082 * lado, -0.14, 0]} tamanho={[0.012, 0.34, 0.05]} cor={c.detalhe} />
      <group position={[0, -0.32, 0]} rotation={cotovelo}>
        <Bloco posicao={[0, -0.1, 0]} tamanho={[0.15, 0.24, 0.16]} cor={c.moletom} />
        <Faixa posicao={[0.077 * lado, -0.09, 0]} tamanho={[0.012, 0.2, 0.05]} cor={c.detalhe} />
        <Faixa posicao={[0, -0.215, 0]} tamanho={[0.158, 0.035, 0.168]} cor={c.detalhe} />
        <Bloco posicao={[0, -0.3, 0]} tamanho={[0.13, 0.13, 0.14]} cor={c.pele} brilho={0.12} />
      </group>
    </group>
  );

  const perna = (lado: 1 | -1, rot: number, joelho: number) => (
    <group position={[0.12 * lado, 0, 0]} rotation={[rot, 0, 0]}>
      <Bloco posicao={[0, -0.23, 0]} tamanho={[0.18, 0.48, 0.19]} cor={c.calca} />
      <Faixa posicao={[0.092 * lado, -0.23, 0]} tamanho={[0.012, 0.44, 0.05]} cor={c.detalhe} />
      <group position={[0, -0.46, 0]} rotation={[joelho, 0, 0]}>
        <Bloco posicao={[0, -0.19, 0]} tamanho={[0.17, 0.38, 0.18]} cor={c.calca} />
        <Faixa posicao={[0.087 * lado, -0.17, 0]} tamanho={[0.012, 0.3, 0.05]} cor={c.detalhe} />
        <Faixa posicao={[0, -0.36, 0]} tamanho={[0.178, 0.04, 0.188]} cor={c.detalhe} />
        {/* tênis com sola branca */}
        <Bloco posicao={[0, -0.415, 0.045]} tamanho={[0.19, 0.08, 0.3]} cor={c.tenis} />
        <Bloco posicao={[0, -0.47, 0.045]} tamanho={[0.2, 0.04, 0.31]} cor={c.sola} brilho={0.1} />
      </group>
    </group>
  );

  // Símbolo </> no peito, feito de barrinhas.
  const logo = (
    <group position={[0, 0.27, 0.162]}>
      {[
        [-0.085, 0.022, 0.6],
        [-0.085, -0.022, -0.6],
        [0.085, 0.022, -0.6],
        [0.085, -0.022, 0.6],
      ].map(([x, y, r], i) => (
        <Faixa key={i} posicao={[x, y, 0]} rotacao={[0, 0, r]} tamanho={[0.06, 0.016, 0.008]} cor={c.detalhe} />
      ))}
      <Faixa posicao={[0, 0, 0]} rotacao={[0, 0, 1.1]} tamanho={[0.12, 0.016, 0.008]} cor={c.detalhe} />
    </group>
  );

  const aro = (x: number) => (
    <group position={[x, 0.27, 0.238]}>
      <Bloco posicao={[0, 0.052, 0]} tamanho={[0.14, 0.022, 0.02]} cor={c.oculos} sombra={false} />
      <Bloco posicao={[0, -0.052, 0]} tamanho={[0.14, 0.022, 0.02]} cor={c.oculos} sombra={false} />
      <Bloco posicao={[-0.06, 0, 0]} tamanho={[0.022, 0.12, 0.02]} cor={c.oculos} sombra={false} />
      <Bloco posicao={[0.06, 0, 0]} tamanho={[0.022, 0.12, 0.02]} cor={c.oculos} sombra={false} />
    </group>
  );

  return (
    <group position={[0, 0.95 + p.altura, 0]}>
      {/* quadril */}
      <Bloco posicao={[0, 0.03, 0]} tamanho={[0.44, 0.18, 0.26]} cor={c.calca} />
      {perna(-1, p.pernaEsq, p.joelhoEsq)}
      {perna(1, p.pernaDir, p.joelhoDir)}

      {/* tronco: moletom */}
      <group position={[0, 0.08, 0]} rotation={[p.inclinacao, p.giroTronco, p.ladoTronco]}>
        <Bloco posicao={[0, 0.29, 0]} tamanho={[0.52, 0.6, 0.3]} cor={c.moletom} />
        <Faixa posicao={[0, 0.015, 0]} tamanho={[0.53, 0.04, 0.31]} cor={c.detalhe} />
        {/* bolso canguru */}
        <Bloco posicao={[0, 0.12, 0.155]} tamanho={[0.3, 0.12, 0.012]} cor="#1f1b2a" sombra={false} />
        {logo}
        {/* capuz e cordões */}
        <Bloco posicao={[0, 0.6, -0.1]} tamanho={[0.44, 0.14, 0.16]} cor={c.moletom} />
        <Bloco posicao={[0, 0.58, 0.07]} tamanho={[0.36, 0.06, 0.16]} cor={c.moletom} />
        <Faixa posicao={[-0.07, 0.47, 0.158]} tamanho={[0.022, 0.15, 0.012]} cor={c.detalhe} />
        <Faixa posicao={[0.07, 0.47, 0.158]} tamanho={[0.022, 0.15, 0.012]} cor={c.detalhe} />
        {braco(-1, p.bracoEsq, p.cotoveloEsq)}
        {braco(1, p.bracoDir, p.cotoveloDir)}
        <Bloco posicao={[0, 0.63, 0]} tamanho={[0.14, 0.08, 0.14]} cor={c.pele} />

        {/* cabeça */}
        <group position={[0, 0.66, 0]} rotation={p.cabeca}>
          <Bloco posicao={[0, 0.25, 0]} tamanho={[0.44, 0.44, 0.44]} cor={c.pele} brilho={0.16} />
          {MECHAS.map(([x, y, z, rx, rz, l, a, pr], i) => (
            <Bloco key={i} posicao={[x, y, z]} rotacao={[rx, 0, rz]} tamanho={[l, a, pr]} cor={c.cabelo} />
          ))}
          {/* olhos (piscam) */}
          {([-1, 1] as const).map((lado) => (
            <group key={lado} position={[0.095 * lado, 0.265, 0.224]} scale={[1, olhoY, 1]}>
              <Bloco tamanho={[0.06, 0.07, 0.01]} cor={c.olho} sombra={false} />
              <mesh position={[0.012, 0.016, 0.007]}>
                <boxGeometry args={[0.018, 0.018, 0.004]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {/* sobrancelhas */}
          <Bloco posicao={[-0.095, 0.34, 0.224]} rotacao={[0, 0, -0.12]} tamanho={[0.09, 0.02, 0.01]} cor={c.cabelo} sombra={false} />
          <Bloco posicao={[0.095, 0.34, 0.224]} rotacao={[0, 0, 0.12]} tamanho={[0.09, 0.02, 0.01]} cor={c.cabelo} sombra={false} />
          {/* óculos */}
          {aro(-0.095)}
          {aro(0.095)}
          <Bloco posicao={[0, 0.285, 0.238]} tamanho={[0.06, 0.018, 0.02]} cor={c.oculos} sombra={false} />
          <Bloco posicao={[-0.228, 0.29, 0.12]} tamanho={[0.016, 0.018, 0.24]} cor={c.oculos} sombra={false} />
          <Bloco posicao={[0.228, 0.29, 0.12]} tamanho={[0.016, 0.018, 0.24]} cor={c.oculos} sombra={false} />
          {/* boca (sorriso de canto que abre quando fala) */}
          <mesh position={[0.02, 0.125, 0.224]} scale={[1, boca, 1]}>
            <boxGeometry args={[0.1, 0.05, 0.01]} />
            <meshStandardMaterial color="#5a2228" roughness={0.6} />
          </mesh>
          {/* fones: arco por cima do cabelo e conchas nas orelhas */}
          <mesh position={[0, 0.26, -0.02]} castShadow>
            <torusGeometry args={[0.3, 0.028, 4, 14, Math.PI]} />
            <meshStandardMaterial color={c.fone} flatShading roughness={0.5} />
          </mesh>
          {([-1, 1] as const).map((lado) => (
            <group key={`fone${lado}`} position={[0.26 * lado, 0.25, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.11, 0.11, 0.09, 8]} />
                <meshStandardMaterial color={c.fone} flatShading roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.05 * -lado, 0]}>
                <cylinderGeometry args={[0.085, 0.085, 0.02, 8]} />
                <meshStandardMaterial color={c.detalhe} emissive={c.detalhe} emissiveIntensity={0.7} flatShading />
              </mesh>
              <mesh position={[0, 0.062 * -lado, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.012, 8]} />
                <meshStandardMaterial color={c.fone} flatShading />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};
