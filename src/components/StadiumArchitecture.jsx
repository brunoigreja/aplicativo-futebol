import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const PITCH_WIDTH = 68;
const PITCH_LENGTH = 105;
const HALF_W = PITCH_WIDTH / 2; // 34
const HALF_L = PITCH_LENGTH / 2; // 52.5

// Geometria concêntrica da pista/arquibancada oval
export const BOWL_INNER_R = 45.5;
export const BOWL_STRAIGHT_HALF_Z = 27.0;

/**
 * Gera a lista de 44 segmentos contínuos ao redor da pista oval concêntrica.
 */
export function buildBowlSegments() {
  const segments = [];
  const straightCount = 6; // 54m / 6 = 9m cada
  const arcCount = 16; // 180° / 16 = 11.25° cada

  // 1. Lado Leste (+X), indo de Norte (-27) para Sul (+27)
  const straightLen = (BOWL_STRAIGHT_HALF_Z * 2) / straightCount;
  for (let i = 0; i < straightCount; i++) {
    const z = -BOWL_STRAIGHT_HALF_Z + (i + 0.5) * straightLen;
    segments.push({
      id: `east-${i}`,
      kind: 'straight',
      sector: 'Leste',
      px: BOWL_INNER_R,
      pz: z,
      nx: 1,
      nz: 0,
      rotY: Math.PI / 2,
      baseWidth: straightLen,
      arcAngleStep: 0,
      hasStair: i === 1 || i === 4,
      hasVomitory: i === 2 || i === 3,
    });
  }

  // 2. Curva Sul (+Z), de ângulo 0 (+X) até π (-X)
  const arcStep = Math.PI / arcCount;
  for (let i = 0; i < arcCount; i++) {
    const theta = (i + 0.5) * arcStep;
    const nx = Math.cos(theta);
    const nz = Math.sin(theta);
    segments.push({
      id: `south-${i}`,
      kind: 'arc',
      sector: 'Sul',
      px: nx * BOWL_INNER_R,
      pz: BOWL_STRAIGHT_HALF_Z + nz * BOWL_INNER_R,
      nx,
      nz,
      rotY: Math.atan2(nx, nz),
      baseWidth: 2 * BOWL_INNER_R * Math.tan(arcStep / 2),
      arcAngleStep: arcStep,
      hasStair: i % 4 === 2,
      hasVomitory: i === 4 || i === 7 || i === 11,
    });
  }

  // 3. Lado Oeste (-X), indo de Sul (+27) para Norte (-27)
  for (let i = 0; i < straightCount; i++) {
    const z = BOWL_STRAIGHT_HALF_Z - (i + 0.5) * straightLen;
    segments.push({
      id: `west-${i}`,
      kind: 'straight',
      sector: 'Oeste',
      px: -BOWL_INNER_R,
      pz: z,
      nx: -1,
      nz: 0,
      rotY: -Math.PI / 2,
      baseWidth: straightLen,
      arcAngleStep: 0,
      hasStair: i === 1 || i === 4,
      hasVomitory: i === 2 || i === 3,
    });
  }

  // 4. Curva Norte (-Z), de ângulo π (-X) até 2π (+X)
  for (let i = 0; i < arcCount; i++) {
    const theta = Math.PI + (i + 0.5) * arcStep;
    const nx = Math.cos(theta);
    const nz = Math.sin(theta);
    segments.push({
      id: `north-${i}`,
      kind: 'arc',
      sector: 'Norte',
      px: nx * BOWL_INNER_R,
      pz: -BOWL_STRAIGHT_HALF_Z + nz * BOWL_INNER_R,
      nx,
      nz,
      rotY: Math.atan2(nx, nz),
      baseWidth: 2 * BOWL_INNER_R * Math.tan(arcStep / 2),
      arcAngleStep: arcStep,
      hasStair: i % 4 === 2,
      hasVomitory: i === 4 || i === 7 || i === 11,
    });
  }

  return segments;
}

const BOWL_SEGMENTS = buildBowlSegments();

function getSegmentWidthAtOffset(seg, offset) {
  if (seg.kind === 'straight') return seg.baseWidth + 0.12;
  return 2 * (BOWL_INNER_R + offset) * Math.tan(seg.arcAngleStep / 2) + 0.24;
}

/**
 * Cria textura de alta resolução (2048x2048) com todo o piso do estádio:
 * gramado listrado ensolarado, marcações oficiais, pista oval terracota e ondas tricolores atrás dos gols.
 */
function createStadiumFloorTexture(stadium) {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // O plano no mundo tem 102m (X) x 154m (Z)
  const worldW = 102;
  const worldH = 154;
  const toX = (wx) => ((wx + worldW / 2) / worldW) * size;
  const toY = (wz) => ((wz + worldH / 2) / worldH) * size;
  const scaleX = size / worldW;
  const scaleY = size / worldH;

  const visual = stadium?.visual || {};
  const hasTrack = visual.hasTrack ?? true;
  const trackColor = visual.trackColor || '#b83c2b';
  const waveColors = visual.dZoneWaves || ['#dc2626', '#f8fafc', '#18181b'];

  // Fundo sintético externo
  ctx.fillStyle = hasTrack ? '#233128' : '#255c28';
  ctx.fillRect(0, 0, size, size);

  // Desenha um estádio oval (capsule) centrado em (0, 0) com semicírculos em z = ±27
  const drawStadiumCapsule = (r, fillStyle, strokeStyle = null, lineWidth = 0) => {
    ctx.beginPath();
    ctx.moveTo(toX(-r), toY(-BOWL_STRAIGHT_HALF_Z));
    ctx.lineTo(toX(-r), toY(BOWL_STRAIGHT_HALF_Z));
    ctx.ellipse(
      toX(0),
      toY(BOWL_STRAIGHT_HALF_Z),
      r * scaleX,
      r * scaleY,
      0,
      Math.PI,
      0,
      true
    );
    ctx.lineTo(toX(r), toY(-BOWL_STRAIGHT_HALF_Z));
    ctx.ellipse(
      toX(0),
      toY(-BOWL_STRAIGHT_HALF_Z),
      r * scaleX,
      r * scaleY,
      0,
      0,
      Math.PI,
      true
    );
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  if (hasTrack) {
    // Anel externo cinza escuro junto à mureta
    drawStadiumCapsule(45.5, '#2b303a');
    // Pista olímpica terracota com raias brancas
    drawStadiumCapsule(44.2, trackColor);
    for (let lane = 1; lane <= 5; lane++) {
      drawStadiumCapsule(44.2 - lane * 1.15, null, 'rgba(255, 255, 255, 0.42)', 2.2);
    }
    // Borda interna da pista
    drawStadiumCapsule(37.6, '#43892c', 'rgba(255, 255, 255, 0.65)', 3);
  } else {
    drawStadiumCapsule(45.5, trackColor);
    drawStadiumCapsule(38.0, '#367d26', 'rgba(255,255,255,0.2)', 2);
  }

  // Ondas características do Morumbis (e cores do clube) nas meias-luas atrás dos gols
  const drawDZoneWaves = (isSouth) => {
    ctx.save();
    // Recorta apenas a área atrás da linha de fundo (|z| > 52.8) e dentro da pista interna (r = 37.3)
    ctx.beginPath();
    const cz = isSouth ? BOWL_STRAIGHT_HALF_Z : -BOWL_STRAIGHT_HALF_Z;
    ctx.ellipse(
      toX(0),
      toY(cz),
      37.2 * scaleX,
      37.2 * scaleY,
      0,
      isSouth ? 0 : Math.PI,
      isSouth ? Math.PI : Math.PI * 2,
      false
    );
    ctx.closePath();
    ctx.clip();

    const dir = isSouth ? 1 : -1;
    const baseZ = isSouth ? 56.5 : -56.5;

    // Fundo verde atrás da linha de fundo
    ctx.fillStyle = '#439c2f';
    ctx.fillRect(0, isSouth ? toY(52.5) : 0, size, isSouth ? size - toY(52.5) : toY(-52.5));

    // 3 faixas onduladas (vermelho, branco, preto no Morumbis)
    const bandOffsets = [0, 3.0, 6.0];
    bandOffsets.forEach((off, idx) => {
      ctx.beginPath();
      const startZ = baseZ + dir * off;
      ctx.moveTo(toX(-38), toY(startZ + dir * 2));
      ctx.bezierCurveTo(
        toX(-16),
        toY(startZ - dir * 3.5),
        toX(16),
        toY(startZ + dir * 4.5),
        toX(38),
        toY(startZ - dir * 1.5)
      );
      ctx.lineTo(toX(38), toY(startZ + dir * 16));
      ctx.lineTo(toX(-38), toY(startZ + dir * 16));
      ctx.closePath();
      ctx.fillStyle = waveColors[idx] || '#dc2626';
      ctx.fill();
    });

    // Caminhos de acesso centrais atrás dos gols
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(toX(-12), toY(isSouth ? 53.2 : -55.0), 24 * scaleX, 1.8 * scaleY);
    ctx.fillRect(toX(-1.1), toY(isSouth ? 53.2 : -66.0), 2.2 * scaleX, 12.8 * scaleY);

    ctx.restore();
  };

  if (hasTrack) {
    drawDZoneWaves(true);
    drawDZoneWaves(false);
  }

  // Margem de grama ao redor do campo oficial
  ctx.fillStyle = '#3f962b';
  ctx.fillRect(
    toX(-HALF_W - 2.6),
    toY(-HALF_L - 1.6),
    (PITCH_WIDTH + 5.2) * scaleX,
    (PITCH_LENGTH + 3.2) * scaleY
  );

  // Gramado oficial listrado (18 faixas nítidas de corte)
  const stripes = 18;
  const stripeLen = PITCH_LENGTH / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#41a32c' : '#53ba38';
    ctx.fillRect(
      toX(-HALF_W),
      toY(-HALF_L + i * stripeLen),
      PITCH_WIDTH * scaleX,
      stripeLen * scaleY + 1
    );
  }

  // Textura sutil da grama
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let i = 0; i < 6000; i++) {
    const gx = toX(-HALF_W + Math.random() * PITCH_WIDTH);
    const gy = toY(-HALF_L + Math.random() * PITCH_LENGTH);
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Marcações oficiais do gramado em branco nítido
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = 4;

  // Linhas laterais e de fundo
  ctx.strokeRect(
    toX(-HALF_W),
    toY(-HALF_L),
    PITCH_WIDTH * scaleX,
    PITCH_LENGTH * scaleY
  );

  // Linha de meio-campo e círculo central
  ctx.beginPath();
  ctx.moveTo(toX(-HALF_W), toY(0));
  ctx.lineTo(toX(HALF_W), toY(0));
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(toX(0), toY(0), 9.15 * scaleX, 9.15 * scaleY, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(toX(0), toY(0), 0.42 * scaleX, 0.42 * scaleY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Áreas Norte e Sul
  const drawPenaltyArea = (isSouth) => {
    const goalZ = isSouth ? HALF_L : -HALF_L;
    const dir = isSouth ? -1 : 1;

    // Grande área (40.32 x 16.5)
    ctx.strokeRect(
      toX(-20.16),
      isSouth ? toY(goalZ - 16.5) : toY(goalZ),
      40.32 * scaleX,
      16.5 * scaleY
    );
    // Pequena área (18.32 x 5.5)
    ctx.strokeRect(
      toX(-9.16),
      isSouth ? toY(goalZ - 5.5) : toY(goalZ),
      18.32 * scaleX,
      5.5 * scaleY
    );
    // Marca do pênalti (11m)
    const penZ = goalZ + dir * 11;
    ctx.beginPath();
    ctx.ellipse(toX(0), toY(penZ), 0.32 * scaleX, 0.32 * scaleY, 0, 0, Math.PI * 2);
    ctx.fill();

    // Meia-lua da área (fora dos 16.5m)
    const arcHalfAngle = Math.acos(5.5 / 9.15);
    const centerAngle = isSouth ? -Math.PI / 2 : Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      toX(0),
      toY(penZ),
      9.15 * scaleX,
      9.15 * scaleY,
      0,
      centerAngle - arcHalfAngle,
      centerAngle + arcHalfAngle
    );
    ctx.stroke();
  };

  drawPenaltyArea(false);
  drawPenaltyArea(true);

  // Arcos de escanteio
  const cornerArcs = [
    [-HALF_W, -HALF_L, 0, Math.PI / 2],
    [HALF_W, -HALF_L, Math.PI / 2, Math.PI],
    [HALF_W, HALF_L, Math.PI, Math.PI * 1.5],
    [-HALF_W, HALF_L, Math.PI * 1.5, Math.PI * 2],
  ];
  cornerArcs.forEach(([cx, cz, a0, a1]) => {
    ctx.beginPath();
    ctx.ellipse(toX(cx), toY(cz), 1.3 * scaleX, 1.3 * scaleY, 0, a0, a1);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Domo do céu realista (Dia ensolarado com nuvens como na foto do Morumbis, ou Noite estrelada).
 */
export function SkyDome({ timeOfDay }) {
  const dayTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#0369a1');
    grad.addColorStop(0.35, '#0284c7');
    grad.addColorStop(0.55, '#38bdf8');
    grad.addColorStop(0.72, '#bae6fd');
    grad.addColorStop(1.0, '#e0f2fe');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Nuvens suaves espalhadas no horizonte e meio do céu
    for (let i = 0; i < 42; i++) {
      const cx = Math.random() * 1024;
      const cy = 120 + Math.random() * 170;
      const rx = 35 + Math.random() * 75;
      const ry = 10 + Math.random() * 20;
      const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cloudGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      cloudGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.32)');
      cloudGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const nightTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.6, '#091124');
    grad.addColorStop(1, '#111c36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 240; i++) {
      ctx.fillRect(Math.random() * 1024, Math.random() * 280, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <mesh>
      <sphereGeometry args={[320, 32, 24]} />
      <meshBasicMaterial
        map={timeOfDay === 'day' ? dayTexture : nightTexture}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Horizonte sutil de cidade ao redor da borda externa do estádio.
 */
export function CityHorizon({ timeOfDay }) {
  const buildings = useMemo(() => {
    const list = [];
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const dist = 148 + (i % 3) * 14;
      const h = 16 + ((i * 17) % 18);
      const w = 10 + ((i * 7) % 10);
      list.push({
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist * 1.18,
        w,
        h,
        rotY: angle,
      });
    }
    return list;
  }, []);

  const color = timeOfDay === 'day' ? '#94a3b8' : '#0f172a';

  return (
    <group>
      {/* Chão externo */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[310, 48]} />
        <meshStandardMaterial color={timeOfDay === 'day' ? '#3f6212' : '#070b14'} roughness={1} />
      </mesh>
      {buildings.map((b, idx) => (
        <mesh key={`bld-${idx}`} position={[b.x, b.h / 2 - 1, b.z]} rotation={[0, b.rotY, 0]}>
          <boxGeometry args={[b.w, b.h, b.w]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Milhares de cadeiras 3D individuais (assento + encosto anatômico) via InstancedMesh
 * em uma única passagem de renderização, respeitando escadarias e vômitórios.
 */
export function InstancedStadiumSeats({ stadium }) {
  const baseMeshRef = useRef();
  const backMeshRef = useRef();

  const visual = stadium?.visual || {};
  const upperColor = visual.upperSeatColor || '#b91c1c';
  const midColor = visual.midSeatColor || '#18181b';
  const lowerColor = visual.lowerSeatColor || '#dc2626';

  const seatInstances = useMemo(() => {
    const items = [];

    const tiers = [
      // Anel 1: Cadeiras Térreas (5 fileiras)
      { rows: 5, dStart: 1.8, dStep: 1.65, yStart: 2.35, yStep: 0.72, color: lowerColor, tierId: 'lower' },
      // Anel 2: Cadeiras Intermediárias / Camarotes (5 fileiras)
      { rows: 5, dStart: 12.6, dStep: 1.75, yStart: 7.45, yStep: 0.92, color: midColor, tierId: 'mid' },
      // Anel 3: Arquibancada Superior (8 fileiras)
      { rows: 8, dStart: 23.4, dStep: 1.75, yStart: 14.55, yStep: 1.12, color: upperColor, tierId: 'upper' },
    ];

    BOWL_SEGMENTS.forEach((seg) => {
      const tx = Math.cos(seg.rotY); // tangente X ao longo da fileira
      const tz = -Math.sin(seg.rotY); // tangente Z ao longo da fileira

      tiers.forEach((tier) => {
        for (let r = 0; r < tier.rows; r++) {
          const d = tier.dStart + r * tier.dStep;
          const y = tier.yStart + r * tier.yStep;
          const segW = getSegmentWidthAtOffset(seg, d);

          // Espaçamento realista de assentos (~0.92m)
          const stepAlong = 0.92;
          const count = Math.max(4, Math.floor((segW - 0.6) / stepAlong));

          for (let c = 0; c < count; c++) {
            const u = (c - (count - 1) / 2) * stepAlong;

            // Deixa espaço para escadaria de concreto no centro dos segmentos com escada
            if (seg.hasStair && Math.abs(u) < 0.72) continue;

            // Deixa vão escuro de entrada (vomitório) nas 3 primeiras fileiras do anel médio/superior
            if (seg.hasVomitory && tier.tierId !== 'lower' && r < 2 && Math.abs(u) < 1.5) continue;

            const sx = seg.px + seg.nx * d + tx * u;
            const sz = seg.pz + seg.nz * d + tz * u;

            items.push({
              x: sx,
              y,
              z: sz,
              rotY: seg.rotY,
              baseColor: tier.color,
              shadeOffset: ((c * 13 + r * 7) % 5) * 0.03 - 0.06,
            });
          }
        }
      });
    });

    return items;
  }, [upperColor, midColor, lowerColor]);

  useEffect(() => {
    if (!baseMeshRef.current || !backMeshRef.current) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    seatInstances.forEach((seat, idx) => {
      // Assento horizontal
      dummy.position.set(seat.x, seat.y + 0.14, seat.z);
      dummy.rotation.set(0, seat.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      baseMeshRef.current.setMatrixAt(idx, dummy.matrix);

      // Encosto levemente inclinado para trás (direção +Z local = para fora)
      const backOffset = 0.18;
      dummy.position.set(
        seat.x + Math.sin(seat.rotY) * backOffset,
        seat.y + 0.42,
        seat.z + Math.cos(seat.rotY) * backOffset
      );
      dummy.rotation.set(-0.18, seat.rotY, 0);
      dummy.updateMatrix();
      backMeshRef.current.setMatrixAt(idx, dummy.matrix);

      color.set(seat.baseColor);
      color.offsetHSL(0, 0, seat.shadeOffset);
      baseMeshRef.current.setColorAt(idx, color);
      backMeshRef.current.setColorAt(idx, color);
    });

    baseMeshRef.current.instanceMatrix.needsUpdate = true;
    backMeshRef.current.instanceMatrix.needsUpdate = true;
    if (baseMeshRef.current.instanceColor) baseMeshRef.current.instanceColor.needsUpdate = true;
    if (backMeshRef.current.instanceColor) backMeshRef.current.instanceColor.needsUpdate = true;
  }, [seatInstances]);

  return (
    <group>
      <instancedMesh
        ref={baseMeshRef}
        args={[null, null, seatInstances.length]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[0.56, 0.14, 0.48]} />
        <meshStandardMaterial roughness={0.45} metalness={0.08} />
      </instancedMesh>

      <instancedMesh
        ref={backMeshRef}
        args={[null, null, seatInstances.length]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[0.54, 0.52, 0.12]} />
        <meshStandardMaterial roughness={0.42} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}

/**
 * Torres de iluminação treliçadas em asa do Morumbis (ícone da foto de referência).
 */
function MorumbisTrussTowers({ timeOfDay }) {
  // 2 grandes torres principais no lado Norte (visíveis à esquerda e direita como na foto) + 2 no Sul
  const towers = [
    { x: -64, z: -56, rotY: Math.PI * 0.22 },
    { x: 64, z: -56, rotY: -Math.PI * 0.22 },
    { x: -64, z: 56, rotY: Math.PI * 0.78 },
    { x: 64, z: 56, rotY: -Math.PI * 0.78 },
  ];

  const lampIntensity = timeOfDay === 'night' ? 2.4 : 0.7;

  return (
    <group>
      {towers.map((t, idx) => (
        <group key={`morumbis-truss-${idx}`} position={[t.x, 24.0, t.z]} rotation={[0, t.rotY, 0]}>
          {/* Colunas duplas de concreto/aço */}
          <mesh position={[-3.2, 6.5, 0]} castShadow>
            <cylinderGeometry args={[0.48, 0.62, 13.5, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} metalness={0.35} />
          </mesh>
          <mesh position={[3.2, 6.5, 0]} castShadow>
            <cylinderGeometry args={[0.48, 0.62, 13.5, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} metalness={0.35} />
          </mesh>

          {/* Cabine / passarela de manutenção intermediária */}
          <mesh position={[0, 5.2, 0]} castShadow>
            <boxGeometry args={[8.0, 1.8, 2.6]} />
            <meshStandardMaterial color="#64748b" roughness={0.7} />
          </mesh>

          {/* Asa treliçada curva no topo */}
          <group position={[0, 13.5, -1.2]} rotation={[0.14, 0, 0]}>
            {/* Moldura metálica principal da asa */}
            <mesh>
              <boxGeometry args={[28, 0.35, 6.2]} />
              <meshStandardMaterial color="#475569" wireframe metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
              <boxGeometry args={[28.4, 0.25, 1.0]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
            </mesh>
            {/* Nervuras transversais da treliça */}
            {Array.from({ length: 9 }).map((_, rib) => (
              <mesh key={`r-${rib}`} position={[-12 + rib * 3, 0.25, 0]}>
                <boxGeometry args={[0.25, 0.45, 6.4]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.6} />
              </mesh>
            ))}
            {/* Banco de refletores voltado para o gramado */}
            <mesh position={[0, -0.55, -2.5]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[22, 1.1, 0.6]} />
              <meshStandardMaterial
                color="#f8fafc"
                emissive="#fef9c3"
                emissiveIntensity={lampIntensity}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Estrutura de concreto dos 3 anéis, grades de proteção, vomitórios e coberturas por estádio.
 */
function StadiumConcreteAndRoof({ stadium, selectedSeat, matchState, timeOfDay }) {
  const visual = stadium?.visual || {};
  const concreteColor = visual.concreteColor || '#d6d3d1';
  const architecture = visual.architecture || 'morumbis-truss';
  const roofColor = visual.roofColor || '#e2e8f0';
  const accentColor = visual.accentColor || '#dc2626';
  const seatPalette = visual.seatPalette || ['#dc2626', '#f8fafc', '#18181b'];

  const activeSector = selectedSeat?.setor;
  const eventSector = matchState.activeAlert?.sector;
  const eventColor = matchState.activeAlert?.alertColor;

  return (
    <group>
      {BOWL_SEGMENTS.map((seg) => {
        const isEvent = eventSector === seg.sector;
        const isSelected = activeSector === seg.sector;
        const ledColor = isEvent ? eventColor || accentColor : accentColor;
        const ledIntensity = isEvent ? 1.8 : isSelected ? 0.9 : 0.3;

        const wFront = getSegmentWidthAtOffset(seg, 0);
        const wLower = getSegmentWidthAtOffset(seg, 5.2);
        const wBalc1 = getSegmentWidthAtOffset(seg, 11.0);
        const wMid = getSegmentWidthAtOffset(seg, 16.0);
        const wBalc2 = getSegmentWidthAtOffset(seg, 21.8);
        const wUpper = getSegmentWidthAtOffset(seg, 29.8);
        const wRim = getSegmentWidthAtOffset(seg, 38.0);

        return (
          <group key={seg.id} position={[seg.px, 0, seg.pz]} rotation={[0, seg.rotY, 0]}>
            {/* Mureta frontal junto à pista */}
            <mesh position={[0, 1.0, 0]} receiveShadow castShadow>
              <boxGeometry args={[wFront, 2.0, 0.9]} />
              <meshStandardMaterial color={concreteColor} roughness={0.85} />
            </mesh>

            {/* Corrimão metálico de proteção na mureta */}
            <mesh position={[0, 2.32, -0.25]}>
              <boxGeometry args={[wFront, 0.08, 0.08]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.35} />
            </mesh>

            {/* Faixa LED discreta de destaque do setor */}
            <mesh position={[0, 1.88, -0.48]}>
              <boxGeometry args={[wFront - 0.15, 0.22, 0.1]} />
              <meshStandardMaterial
                color={ledColor}
                emissive={ledColor}
                emissiveIntensity={ledIntensity}
              />
            </mesh>

            {/* Rampa inclinada de concreto - Anel Inferior */}
            <mesh position={[0, 3.6, 5.4]} rotation={[-0.39, 0, 0]} receiveShadow>
              <boxGeometry args={[wLower, 0.7, 9.8]} />
              <meshStandardMaterial color="#64748b" roughness={0.92} />
            </mesh>

            {/* Escadaria visível no anel inferior */}
            {seg.hasStair && (
              <mesh position={[0, 3.85, 5.4]} rotation={[-0.39, 0, 0]}>
                <boxGeometry args={[1.2, 0.35, 9.5]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
              </mesh>
            )}

            {/* Balcão branco do Anel Intermediário + guarda-corpo */}
            <mesh position={[0, 6.3, 11.2]} receiveShadow castShadow>
              <boxGeometry args={[wBalc1, 1.4, 1.6]} />
              <meshStandardMaterial color={concreteColor} roughness={0.8} />
            </mesh>
            <mesh position={[0, 7.25, 10.5]}>
              <boxGeometry args={[wBalc1, 0.09, 0.09]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
            </mesh>

            {/* Rampa de concreto - Anel Intermediário (camarotes escuros) */}
            <mesh position={[0, 9.3, 16.2]} rotation={[-0.46, 0, 0]} receiveShadow>
              <boxGeometry args={[wMid, 0.8, 10.6]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>

            {/* Balcão branco da Arquibancada Superior */}
            <mesh position={[0, 13.3, 21.8]} receiveShadow castShadow>
              <boxGeometry args={[wBalc2, 1.9, 1.8]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.78} />
            </mesh>
            <mesh position={[0, 14.5, 21.0]}>
              <boxGeometry args={[wBalc2, 0.1, 0.1]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
            </mesh>

            {/* Rampa de concreto - Arquibancada Superior */}
            <mesh position={[0, 18.6, 29.8]} rotation={[-0.55, 0, 0]} receiveShadow>
              <boxGeometry args={[wUpper, 0.9, 16.5]} />
              <meshStandardMaterial color="#64748b" roughness={0.92} />
            </mesh>

            {/* Escadaria de concreto no anel superior */}
            {seg.hasStair && (
              <mesh position={[0, 18.9, 29.8]} rotation={[-0.55, 0, 0]}>
                <boxGeometry args={[1.35, 0.45, 16.0]} />
                <meshStandardMaterial color="#d6d3d1" roughness={0.85} />
              </mesh>
            )}

            {/* Portal escuro de entrada (vomitório) na arquibancada superior */}
            {seg.hasVomitory && (
              <mesh position={[0, 15.2, 24.0]}>
                <boxGeometry args={[2.6, 2.2, 2.2]} />
                <meshStandardMaterial color="#090d16" roughness={0.95} />
              </mesh>
            )}

            {/* Parede externa traseira e coroamento tricolor/colorido */}
            <mesh position={[0, 12.6, 37.8]} receiveShadow>
              <boxGeometry args={[wRim, 25.2, 1.4]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.85} />
            </mesh>
            <mesh position={[0, 24.4, 37.0]}>
              <boxGeometry args={[wRim, 0.55, 0.5]} />
              <meshStandardMaterial color={seatPalette[0] || accentColor} />
            </mesh>
            <mesh position={[0, 24.95, 37.0]}>
              <boxGeometry args={[wRim, 0.55, 0.5]} />
              <meshStandardMaterial color={seatPalette[1] || '#f8fafc'} />
            </mesh>

            {/* Cobertura específica para estádios cobertos */}
            {architecture === 'cable-ring' && (
              <group position={[0, 28.8, 26.5]} rotation={[0.05, 0, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[wRim, 0.55, 24]} />
                  <meshStandardMaterial color={roofColor} roughness={0.5} metalness={0.2} />
                </mesh>
                <mesh position={[0, -0.45, -11.5]}>
                  <boxGeometry args={[wRim, 0.35, 0.5]} />
                  <meshStandardMaterial color="#64748b" metalness={0.7} />
                </mesh>
              </group>
            )}

            {architecture === 'petals' && (
              <group position={[0, 28.6, 27.5]} rotation={[0.08, 0, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[wRim * 0.88, 0.45, 23]} />
                  <meshStandardMaterial color={roofColor} roughness={0.45} />
                </mesh>
                <mesh position={[wRim * 0.46, 0.25, 0]}>
                  <boxGeometry args={[0.45, 0.9, 23.5]} />
                  <meshStandardMaterial color={accentColor} roughness={0.4} />
                </mesh>
              </group>
            )}

            {(architecture === 'modern-arena' || visual.bowlStyle === 'arena') && (
              <group position={[0, 28.4, 25.5]} rotation={[0.03, 0, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[wRim, 0.75, 26]} />
                  <meshStandardMaterial color={roofColor} roughness={0.55} metalness={0.35} />
                </mesh>
                <mesh position={[0, -0.5, -12.6]}>
                  <boxGeometry args={[wRim, 0.4, 0.8]} />
                  <meshStandardMaterial color={accentColor} roughness={0.4} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Torres treliçadas em asa icônicas do Morumbis */}
      {architecture === 'morumbis-truss' && <MorumbisTrussTowers timeOfDay={timeOfDay} />}
    </group>
  );
}

/**
 * Piso completo do estádio + traves 3D detalhadas + bandeiras + bancos de reservas.
 */
export function ProfessionalPitchAndTrack({ stadium, alertColor }) {
  const floorTexture = useMemo(() => createStadiumFloorTexture(stadium), [stadium]);

  const homeColor = stadium?.match?.home?.color || '#dc2626';
  const awayColor = stadium?.match?.away?.color || '#16a34a';
  const accentColor = stadium?.visual?.accentColor || homeColor;

  const renderGoal = (zPos, facingSign) => {
    const netDepth = 2.4;
    const goalW = 7.32;
    const goalH = 2.44;
    const backZ = zPos - facingSign * netDepth;
    const midZ = zPos - facingSign * (netDepth / 2);

    return (
      <group key={`goal-${zPos}`}>
        {/* Traves e travessão */}
        <mesh position={[-goalW / 2, goalH / 2, zPos]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, zPos]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[0, goalH, zPos]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalW + 0.18, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>

        {/* Hastes traseiras da rede */}
        <mesh position={[-goalW / 2, goalH / 2, backZ]}>
          <cylinderGeometry args={[0.05, 0.05, goalH, 8]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, backZ]}>
          <cylinderGeometry args={[0.05, 0.05, goalH, 8]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>

        {/* Rede em malha */}
        <mesh position={[0, goalH / 2, backZ]}>
          <planeGeometry args={[goalW, goalH, 16, 6]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.35} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[0, goalH, midZ]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, netDepth, 16, 4]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.32} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[-goalW / 2, goalH / 2, midZ]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[netDepth, goalH, 4, 6]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.32} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, midZ]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[netDepth, goalH, 4, 6]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.32} side={THREE.DoubleSide} wireframe />
        </mesh>
      </group>
    );
  };

  const corners = [
    [-HALF_W, -HALF_L],
    [HALF_W, -HALF_L],
    [-HALF_W, HALF_L],
    [HALF_W, HALF_L],
  ];

  const ledBoardColor = alertColor || accentColor;

  return (
    <group>
      {/* Piso completo em alta resolução (102m x 154m) */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[102, 154]} />
        <meshStandardMaterial map={floorTexture} roughness={0.86} />
      </mesh>

      {renderGoal(-HALF_L, 1)}
      {renderGoal(HALF_L, -1)}

      {/* Bandeiras de escanteio */}
      {corners.map(([cx, cz], idx) => (
        <group key={`corner-${idx}`} position={[cx, 0, cz]}>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.2, 1.35, 0]}>
            <planeGeometry args={[0.38, 0.25]} />
            <meshStandardMaterial color={accentColor} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Bancos de reservas na lateral Oeste */}
      {[-11, 11].map((zBench, idx) => (
        <group key={`bench-${idx}`} position={[-38.0, 0, zBench]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[1.5, 1.9, 8.2]} />
            <meshStandardMaterial color="#18181b" roughness={0.45} />
          </mesh>
          <mesh position={[0.2, 1.95, 0]}>
            <boxGeometry args={[2.0, 0.12, 8.4]} />
            <meshStandardMaterial color={idx === 0 ? homeColor : awayColor} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Placas LED perimetrais */}
      <mesh position={[39.5, 0.5, 0]}>
        <boxGeometry args={[0.35, 0.92, 96]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={ledBoardColor}
          emissiveIntensity={alertColor ? 1.1 : 0.35}
        />
      </mesh>
      <mesh position={[-39.5, 0.5, 0]}>
        <boxGeometry args={[0.35, 0.92, 96]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive={ledBoardColor}
          emissiveIntensity={alertColor ? 1.1 : 0.35}
        />
      </mesh>
    </group>
  );
}

/**
 * Montagem completa da arquitetura profissional do estádio.
 */
export function ProfessionalStadiumBowl({ stadium, selectedSeat, matchState, timeOfDay }) {
  return (
    <group name={`pro-stadium-${stadium?.id || 'morumbis'}`}>
      <ProfessionalPitchAndTrack
        stadium={stadium}
        alertColor={matchState.activeAlert?.alertColor}
      />
      <StadiumConcreteAndRoof
        stadium={stadium}
        selectedSeat={selectedSeat}
        matchState={matchState}
        timeOfDay={timeOfDay}
      />
      <InstancedStadiumSeats stadium={stadium} />
    </group>
  );
}
