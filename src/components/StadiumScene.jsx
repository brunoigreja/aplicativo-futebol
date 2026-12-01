import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { formatMatchClock, getMatchPeriod } from '../data/initialMatch';

const PITCH_WIDTH = 68;
const PITCH_LENGTH = 105;
const HALF_W = PITCH_WIDTH / 2; // 34
const HALF_L = PITCH_LENGTH / 2; // 52.5

// Centro dos arcos de esquina que unem os 4 setores do anel oval do Morumbis
const CORNER_CX = 32;
const CORNER_CZ = 48;

/**
 * Cria textura procedural do gramado com faixas alternadas de corte.
 */
function createPitchGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const stripes = 18;
  const stripeH = canvas.height / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d7837' : '#238a40';
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH + 1);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Cria textura para a pista perimetral terracota característica do Morumbis.
 */
function createTrackTexture(trackColor = '#8f3929', showLanes = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = trackColor;
  ctx.fillRect(0, 0, 512, 512);

  if (showLanes) {
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 5; i++) {
      const pad = i * 16;
      ctx.strokeRect(pad, pad, 512 - pad * 2, 512 - pad * 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cria textura para placas de identificação dos setores do Morumbis.
 */
function createSectorSignTexture(title, subtitle, accentColor, palette = ['#dc2626', '#f8fafc', '#0f172a']) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Faixa de cores do estádio no topo da placa
  ctx.fillStyle = palette[0] || '#dc2626';
  ctx.fillRect(0, 0, canvas.width / 3, 10);
  ctx.fillStyle = palette[1] || '#f8fafc';
  ctx.fillRect(canvas.width / 3, 0, canvas.width / 3, 10);
  ctx.fillStyle = palette[2] || '#0f172a';
  ctx.fillRect((canvas.width / 3) * 2, 0, canvas.width / 3, 10);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, canvas.height - 8, canvas.width, 8);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), canvas.width / 2, 54);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(subtitle.toUpperCase(), canvas.width / 2, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Desenha o conteúdo do Telão 3D do Morumbis em um Canvas2D.
 */
function drawScoreboardCanvas(canvas, matchState, stadium) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { teams, score, elapsedSeconds, activeAlert } = matchState;
  const clock = formatMatchClock(elapsedSeconds);
  const period = getMatchPeriod(elapsedSeconds);
  const accent = stadium?.visual?.accentColor || teams.home.color || '#dc2626';
  const telaoTitle = stadium?.visual?.telaoTitle || 'ESTÁDIO 3D';

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#09090b');
  bg.addColorStop(1, '#18181b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Moldura LED
  ctx.strokeStyle = activeAlert ? activeAlert.alertColor || accent : accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Cabeçalho do estádio
  ctx.fillStyle = '#111827';
  ctx.fillRect(24, 20, w - 48, 56);

  ctx.fillStyle = teams.home.color;
  ctx.fillRect(36, 32, 16, 32);
  ctx.fillStyle = teams.away.color;
  ctx.fillRect(54, 32, 10, 32);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${telaoTitle} • AO VIVO`, 80, 48);

  ctx.fillStyle = matchState.isRunning ? '#ef4444' : '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText(`${period.toUpperCase()}  •  ${clock}`, w - 44, 48);

  const midY = 178;

  // Time Casa
  ctx.fillStyle = teams.home.color;
  ctx.fillRect(44, midY - 48, 18, 96);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 52px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(teams.home.shortName, 82, midY - 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(teams.home.name, 82, midY + 34);

  // Caixa do placar central
  ctx.fillStyle = '#09090b';
  ctx.fillRect(w / 2 - 140, midY - 62, 280, 124);
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 4;
  ctx.strokeRect(w / 2 - 140, midY - 62, 280, 124);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${score.home}  x  ${score.away}`, w / 2, midY + 4);

  // Time Visitante
  ctx.fillStyle = teams.away.color;
  ctx.fillRect(w - 64, midY - 48, 16, 96);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 52px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(teams.away.shortName, w - 82, midY - 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(teams.away.name, w - 82, midY + 34);

  // Faixa de evento / ticker
  const latestEvent = activeAlert || matchState.events[0];
  ctx.fillStyle = activeAlert ? activeAlert.alertColor || accent : '#1f2937';
  ctx.fillRect(24, h - 86, w - 48, 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 27px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  const bannerText = latestEvent
    ? `${latestEvent.icon}  ${latestEvent.title.toUpperCase()} (${latestEvent.minute}')`
    : stadium?.name?.toUpperCase() || 'ESTÁDIO 3D';
  ctx.fillText(bannerText, w / 2, h - 54);
}

/**
 * Telão 3D sincronizado (Norte e Sul).
 */
function StadiumScoreboard3D({ position, rotationY, matchState, stadium }) {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 360;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { canvas: c, texture: t };
  }, []);

  const scoreKey = `${stadium?.id}-${matchState.score.home}-${matchState.score.away}-${Math.floor(
    matchState.elapsedSeconds
  )}-${matchState.isRunning}-${matchState.activeAlert?.id || ''}-${
    matchState.events[0]?.id || ''
  }`;

  useEffect(() => {
    drawScoreboardCanvas(canvas, matchState, stadium);
    texture.needsUpdate = true;
  }, [canvas, texture, scoreKey, matchState, stadium]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.5]}>
        <boxGeometry args={[28, 10, 0.8]} />
        <meshStandardMaterial color="#18181b" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-10, -6.2, -0.5]}>
        <boxGeometry args={[0.9, 3.2, 0.7]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[10, -6.2, -0.5]}>
        <boxGeometry args={[0.9, 3.2, 0.7]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[26.4, 8.8]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.9}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

/**
 * Gramado oficial, pista/entorno configurável por estádio, traves, bancos de reservas e painéis LED.
 */
function FootballPitch({ alertColor, stadium }) {
  const trackColor = stadium?.visual?.trackColor || '#8f3929';
  const hasTrack = stadium?.visual?.hasTrack ?? true;
  const homeColor = stadium?.match?.home?.color || '#dc2626';
  const awayColor = stadium?.match?.away?.color || '#16a34a';
  const accentColor = stadium?.visual?.accentColor || homeColor;

  const grassTexture = useMemo(() => createPitchGrassTexture(), []);
  const trackTexture = useMemo(
    () => createTrackTexture(trackColor, hasTrack),
    [trackColor, hasTrack]
  );

  const lineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f8fafc',
        side: THREE.DoubleSide,
      }),
    []
  );

  const lineY = 0.025;
  const lw = 0.22;

  const renderGoal = (zPos, facingSign) => {
    const netDepth = 2.2;
    const goalW = 7.32;
    const goalH = 2.44;
    const backZ = zPos - facingSign * netDepth;
    const midZ = zPos - facingSign * (netDepth / 2);

    return (
      <group key={`goal-${zPos}`}>
        <mesh position={[-goalW / 2, goalH / 2, zPos]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, zPos]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, goalH, zPos]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, goalW + 0.18, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, goalH / 2, backZ]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.28} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[0, goalH, midZ]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, netDepth]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.25} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[-goalW / 2, goalH / 2, midZ]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[netDepth, goalH]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.25} side={THREE.DoubleSide} wireframe />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, midZ]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[netDepth, goalH]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.25} side={THREE.DoubleSide} wireframe />
        </mesh>
      </group>
    );
  };

  const renderPenaltyBox = (zGoal, sign) => {
    const boxEdgeZ = zGoal + sign * 16.5;
    const goalAreaEdgeZ = zGoal + sign * 5.5;
    const penSpotZ = zGoal + sign * 11;
    const arcRotation = sign > 0 ? Math.PI * 0.19 : Math.PI * 1.19;

    return (
      <group key={`box-${zGoal}`}>
        <mesh position={[0, lineY, boxEdgeZ]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[40.32 + lw, lw]} />
        </mesh>
        <mesh position={[-20.16, lineY, zGoal + sign * 8.25]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[lw, 16.5]} />
        </mesh>
        <mesh position={[20.16, lineY, zGoal + sign * 8.25]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[lw, 16.5]} />
        </mesh>
        <mesh position={[0, lineY, goalAreaEdgeZ]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[18.32 + lw, lw]} />
        </mesh>
        <mesh position={[-9.16, lineY, zGoal + sign * 2.75]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[lw, 5.5]} />
        </mesh>
        <mesh position={[9.16, lineY, zGoal + sign * 2.75]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <planeGeometry args={[lw, 5.5]} />
        </mesh>
        <mesh position={[0, lineY, penSpotZ]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
          <circleGeometry args={[0.28, 16]} />
        </mesh>
        <mesh position={[0, lineY, penSpotZ]} rotation={[-Math.PI / 2, 0, arcRotation]} material={lineMat}>
          <ringGeometry args={[9.05, 9.25, 32, 1, 0, Math.PI * 0.62]} />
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
      {/* Pista olímpica / perimetral terracota clássica do Morumbis */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[98, 132]} />
        <meshStandardMaterial map={trackTexture} roughness={0.92} />
      </mesh>

      {/* Margem sintética verde imediata ao redor do gramado */}
      <mesh position={[0, -0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[76, 113]} />
        <meshStandardMaterial color="#18472a" roughness={0.9} />
      </mesh>

      {/* Gramado principal */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PITCH_WIDTH, PITCH_LENGTH]} />
        <meshStandardMaterial map={grassTexture} roughness={0.85} />
      </mesh>

      {/* Marcações oficiais */}
      <mesh position={[-HALF_W, lineY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <planeGeometry args={[lw, PITCH_LENGTH + lw]} />
      </mesh>
      <mesh position={[HALF_W, lineY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <planeGeometry args={[lw, PITCH_LENGTH + lw]} />
      </mesh>
      <mesh position={[0, lineY, -HALF_L]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <planeGeometry args={[PITCH_WIDTH + lw, lw]} />
      </mesh>
      <mesh position={[0, lineY, HALF_L]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <planeGeometry args={[PITCH_WIDTH + lw, lw]} />
      </mesh>
      <mesh position={[0, lineY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <planeGeometry args={[PITCH_WIDTH, lw]} />
      </mesh>
      <mesh position={[0, lineY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <ringGeometry args={[9.05, 9.25, 48]} />
      </mesh>
      <mesh position={[0, lineY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
        <circleGeometry args={[0.35, 20]} />
      </mesh>

      {renderPenaltyBox(-HALF_L, 1)}
      {renderPenaltyBox(HALF_L, -1)}
      {renderGoal(-HALF_L, 1)}
      {renderGoal(HALF_L, -1)}

      {/* Bandeiras de escanteio */}
      {corners.map(([cx, cz], idx) => (
        <group key={`corner-${idx}`} position={[cx, 0, cz]}>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.18, 1.35, 0]}>
            <planeGeometry args={[0.36, 0.24]} />
            <meshStandardMaterial color="#dc2626" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Bancos de reservas na lateral Oeste */}
      {[-11, 11].map((zBench, idx) => (
        <group key={`bench-${idx}`} position={[-37.2, 0, zBench]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <boxGeometry args={[1.6, 2.0, 8.5]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} />
          </mesh>
          <mesh position={[0.2, 2.05, 0]}>
            <boxGeometry args={[2.1, 0.14, 8.6]} />
            <meshStandardMaterial color={idx === 0 ? homeColor : awayColor} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Placas LED perimetrais */}
      <mesh position={[39.2, 0.52, 0]}>
        <boxGeometry args={[0.4, 0.95, 96]} />
        <meshStandardMaterial color="#0f172a" emissive={ledBoardColor} emissiveIntensity={alertColor ? 0.9 : 0.35} />
      </mesh>
      <mesh position={[-39.2, 0.52, 0]}>
        <boxGeometry args={[0.4, 0.95, 96]} />
        <meshStandardMaterial color="#0f172a" emissive={ledBoardColor} emissiveIntensity={alertColor ? 0.9 : 0.35} />
      </mesh>
      <mesh position={[0, 0.52, -57]}>
        <boxGeometry args={[68, 0.95, 0.4]} />
        <meshStandardMaterial color="#0f172a" emissive={ledBoardColor} emissiveIntensity={alertColor ? 0.9 : 0.35} />
      </mesh>
      <mesh position={[0, 0.52, 57]}>
        <boxGeometry args={[68, 0.95, 0.4]} />
        <meshStandardMaterial color="#0f172a" emissive={ledBoardColor} emissiveIntensity={alertColor ? 0.9 : 0.35} />
      </mesh>
    </group>
  );
}

/**
 * Perfil transversal em 3 anéis do Morumbis (Térrea, Intermediária e Arquibancada Superior).
 * Reutilizado tanto pelos setores retos quanto pelas cunhas das 4 curvas.
 */
function MorumbisTierSlice({
  width,
  showTricolorSeats = true,
  showPillars = false,
  seatPalette = ['#dc2626', '#f8fafc', '#18181b'],
  concreteColor = '#cbd5e1',
  hasRoof = false,
  roofColor = '#e2e8f0',
}) {
  const lowerRows = 4; // z: 1.0 -> 7.6, y: 2.2 -> 5.5
  const midRows = 5; // z: 10.2 -> 19.0, y: 7.2 -> 12.2
  const upperRows = 6; // z: 21.8 -> 33.8, y: 14.5 -> 23.0

  // Padrão de cores das fileiras do estádio selecionado
  const getSeatColor = (idx) => seatPalette[idx % seatPalette.length] || '#dc2626';

  return (
    <group>
      {/* Mureta frontal em concreto */}
      <mesh position={[0, 1.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 2.1, 1.0]} />
        <meshStandardMaterial color={concreteColor} roughness={0.85} />
      </mesh>

      {/* Anel 1: Cadeiras Térreas */}
      {Array.from({ length: lowerRows }).map((_, idx) => {
        const y = 2.1 + idx * 0.95;
        const z = 1.4 + idx * 1.9;
        return (
          <group key={`t-${idx}`} position={[0, y, z]}>
            <mesh receiveShadow>
              <boxGeometry args={[width, 0.95, 2.0]} />
              <meshStandardMaterial color="#334155" roughness={0.9} />
            </mesh>
            {showTricolorSeats && (
              <mesh position={[0, 0.54, -0.25]}>
                <boxGeometry args={[width - 0.3, 0.16, 0.85]} />
                <meshStandardMaterial color={getSeatColor(idx)} roughness={0.6} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Balcão / Anel Intermediário */}
      <mesh position={[0, 6.2, 9.6]} receiveShadow castShadow>
        <boxGeometry args={[width, 1.7, 1.8]} />
        <meshStandardMaterial color={concreteColor} roughness={0.8} />
      </mesh>

      {/* Anel 2: Cadeiras Intermediárias / Camarotes */}
      {Array.from({ length: midRows }).map((_, idx) => {
        const y = 7.2 + idx * 1.15;
        const z = 11.2 + idx * 2.0;
        return (
          <group key={`m-${idx}`} position={[0, y, z]}>
            <mesh receiveShadow>
              <boxGeometry args={[width, 1.15, 2.1]} />
              <meshStandardMaterial color="#273244" roughness={0.9} />
            </mesh>
            {showTricolorSeats && (
              <mesh position={[0, 0.64, -0.25]}>
                <boxGeometry args={[width - 0.3, 0.18, 0.9]} />
                <meshStandardMaterial color={getSeatColor(idx)} roughness={0.55} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Balcão da Arquibancada Superior */}
      <mesh position={[0, 13.5, 21.0]} receiveShadow castShadow>
        <boxGeometry args={[width, 1.9, 1.8]} />
        <meshStandardMaterial color={concreteColor} roughness={0.8} />
      </mesh>

      {/* Anel 3: Arquibancada Superior */}
      {Array.from({ length: upperRows }).map((_, idx) => {
        const y = 14.7 + idx * 1.45;
        const z = 22.8 + idx * 2.1;
        return (
          <group key={`u-${idx}`} position={[0, y, z]}>
            <mesh receiveShadow>
              <boxGeometry args={[width, 1.45, 2.2]} />
              <meshStandardMaterial color="#1f2937" roughness={0.9} />
            </mesh>
            {showTricolorSeats && (
              <mesh position={[0, 0.78, -0.25]}>
                <boxGeometry args={[width - 0.3, 0.2, 0.9]} />
                <meshStandardMaterial color={getSeatColor(idx)} roughness={0.55} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Parede traseira e coroamento colorido do estádio */}
      <mesh position={[0, 13.0, 35.4]} receiveShadow>
        <boxGeometry args={[width, 26.0, 1.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 24.4, 34.6]}>
        <boxGeometry args={[width, 0.65, 0.5]} />
        <meshStandardMaterial color={seatPalette[0] || '#dc2626'} />
      </mesh>
      <mesh position={[0, 25.05, 34.6]}>
        <boxGeometry args={[width, 0.65, 0.5]} />
        <meshStandardMaterial color={seatPalette[1] || '#f8fafc'} />
      </mesh>
      <mesh position={[0, 25.7, 34.6]}>
        <boxGeometry args={[width, 0.65, 0.5]} />
        <meshStandardMaterial color={seatPalette[2] || '#09090b'} />
      </mesh>

      {/* Cobertura opcional em balanço (para estádios cobertos como Maracanã, Beira-Rio, Mineirão, Arenas) */}
      {hasRoof && (
        <mesh position={[0, 28.8, 22.5]} rotation={[0.06, 0, 0]} castShadow>
          <boxGeometry args={[width + 0.5, 0.65, 26]} />
          <meshStandardMaterial color={roofColor} roughness={0.55} metalness={0.25} />
        </mesh>
      )}

      {/* Nervuras externas brutalistas de concreto */}
      {showPillars && (
        <mesh position={[0, 13.5, 36.6]} castShadow>
          <boxGeometry args={[1.4, 27, 2.0]} />
          <meshStandardMaterial color={concreteColor} roughness={0.8} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Setor reto do Morumbis com faixa LED reativa, placa de setor e refletores na borda superior.
 */
function MorumbisStraightStand({
  position,
  rotationY,
  spanWidth,
  sectorName,
  subtitle,
  color,
  seatPalette,
  concreteColor,
  hasRoof,
  roofColor,
  defaultLedColor,
  isSelectedSector,
  isEventSector,
  eventColor,
}) {
  const ledRef = useRef();
  const signTex = useMemo(
    () => createSectorSignTexture(sectorName, subtitle, color, seatPalette),
    [sectorName, subtitle, color, seatPalette]
  );

  useFrame(({ clock }) => {
    if (!ledRef.current) return;
    if (isEventSector) {
      const pulse = 1.2 + Math.sin(clock.elapsedTime * 10) * 0.75;
      ledRef.current.emissive.set(eventColor || color);
      ledRef.current.emissiveIntensity = pulse;
    } else if (isSelectedSector) {
      ledRef.current.emissive.set(color);
      ledRef.current.emissiveIntensity = 0.85;
    } else {
      ledRef.current.emissive.set(defaultLedColor || color);
      ledRef.current.emissiveIntensity = 0.25;
    }
  });

  const pillarOffsets = [-spanWidth * 0.35, 0, spanWidth * 0.35];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <MorumbisTierSlice
        width={spanWidth}
        showTricolorSeats
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
      />

      {/* Faixa LED ao longo da mureta frontal */}
      <mesh position={[0, 2.15, -0.55]}>
        <boxGeometry args={[spanWidth - 1, 0.35, 0.2]} />
        <meshStandardMaterial ref={ledRef} color={color} roughness={0.3} />
      </mesh>

      {/* Placa do setor no balcão da arquibancada superior */}
      <mesh position={[0, 13.5, 20.0]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[20, 2.2]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={0.45}
          roughness={0.4}
        />
      </mesh>

      {/* Pilares externos e torres de refletores sobre a borda superior (visual clássico do Morumbis) */}
      {pillarOffsets.map((px, idx) => (
        <group key={`rib-${idx}`} position={[px, 0, 0]}>
          <mesh position={[0, 13.5, 36.4]} castShadow>
            <boxGeometry args={[1.6, 27, 2.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 28.0, 34.4]}>
            <boxGeometry args={[0.7, 4.2, 0.7]} />
            <meshStandardMaterial color="#475569" metalness={0.6} />
          </mesh>
          <mesh position={[0, 30.2, 33.8]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[7.0, 2.0, 0.9]} />
            <meshStandardMaterial color="#f8fafc" emissive="#fef9c3" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Curva de esquina em 3 anéis conectando continuamente dois setores retos do Morumbis.
 */
function MorumbisCornerBowl({
  centerX,
  centerZ,
  startAngle,
  endAngle,
  seatPalette,
  concreteColor,
  hasRoof,
  roofColor,
}) {
  const segments = 6;
  const step = (endAngle - startAngle) / segments;
  const rInner = 12.5; // distância exata do centro da curva até a mureta frontal

  return (
    <group position={[centerX, 0, centerZ]}>
      {Array.from({ length: segments }).map((_, idx) => {
        const angle = startAngle + (idx + 0.5) * step;
        const sliceWidth = 2 * 45 * Math.tan(Math.abs(step) / 2) + 0.8;
        return (
          <group key={`wedge-${idx}`} rotation={[0, angle, 0]}>
            <group position={[0, 0, rInner]}>
              <MorumbisTierSlice
                width={sliceWidth}
                showTricolorSeats
                showPillars={idx % 2 === 1}
                seatPalette={seatPalette}
                concreteColor={concreteColor}
                hasRoof={hasRoof}
                roofColor={roofColor}
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Estádio procedural configurável conforme o estádio escolhido no mapa do Brasil.
 */
function MorumbisProceduralStadium({ selectedSeat, matchState, stadium }) {
  const activeSector = selectedSeat?.setor;
  const eventSector = matchState.activeAlert?.sector;
  const eventColor = matchState.activeAlert?.alertColor;

  const visual = stadium?.visual || {};
  const seatPalette = visual.seatPalette || ['#dc2626', '#f8fafc', '#18181b'];
  const concreteColor = visual.concreteColor || '#cbd5e1';
  const hasRoof = Boolean(visual.hasRoof);
  const roofColor = visual.roofColor || '#e2e8f0';
  const accentColor = visual.accentColor || '#dc2626';
  const homeShort = stadium?.match?.home?.shortName || 'CASA';
  const awayShort = stadium?.match?.away?.shortName || 'VIS';
  const homeColor = stadium?.match?.home?.color || accentColor;
  const awayColor = stadium?.match?.away?.color || '#64748b';
  const stadiumLabel = stadium?.shortName || 'Estádio 3D';

  return (
    <group name={`stadium-${stadium?.id || 'default'}`}>
      <FootballPitch alertColor={eventColor} stadium={stadium} />

      {/* Setor Sul (+Z): Arquibancada Mandante */}
      <MorumbisStraightStand
        position={[0, 0, CORNER_CZ + 12.5]}
        rotationY={0}
        spanWidth={CORNER_CX * 2}
        sectorName="Arquibancada Sul"
        subtitle={`Torcida ${homeShort} • ${stadiumLabel}`}
        color={homeColor}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
        defaultLedColor={accentColor}
        isSelectedSector={activeSector === 'Sul'}
        isEventSector={eventSector === 'Sul'}
        eventColor={eventColor}
      />

      {/* Setor Norte (-Z): Arquibancada Visitante */}
      <MorumbisStraightStand
        position={[0, 0, -(CORNER_CZ + 12.5)]}
        rotationY={Math.PI}
        spanWidth={CORNER_CX * 2}
        sectorName="Arquibancada Norte"
        subtitle={`Gol Norte • Visitante (${awayShort})`}
        color={awayColor}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
        defaultLedColor={accentColor}
        isSelectedSector={activeSector === 'Norte'}
        isEventSector={eventSector === 'Norte'}
        eventColor={eventColor}
      />

      {/* Setor Leste (+X): Cadeiras Centrais */}
      <MorumbisStraightStand
        position={[CORNER_CX + 12.5, 0, 0]}
        rotationY={Math.PI / 2}
        spanWidth={CORNER_CZ * 2}
        sectorName="Setor Leste"
        subtitle="Cadeiras Centrais"
        color={accentColor}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
        defaultLedColor={accentColor}
        isSelectedSector={activeSector === 'Leste'}
        isEventSector={eventSector === 'Leste'}
        eventColor={eventColor}
      />

      {/* Setor Oeste (-X): Camarote & Área Técnica */}
      <MorumbisStraightStand
        position={[-(CORNER_CX + 12.5), 0, 0]}
        rotationY={-Math.PI / 2}
        spanWidth={CORNER_CZ * 2}
        sectorName="Setor Oeste"
        subtitle={`Camarote ${stadiumLabel} & Tribuna`}
        color="#f8fafc"
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
        defaultLedColor={accentColor}
        isSelectedSector={activeSector === 'Oeste'}
        isEventSector={eventSector === 'Oeste'}
        eventColor={eventColor}
      />

      {/* 4 Curvas contínuas */}
      <MorumbisCornerBowl
        centerX={CORNER_CX}
        centerZ={CORNER_CZ}
        startAngle={0}
        endAngle={Math.PI / 2}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
      />
      <MorumbisCornerBowl
        centerX={CORNER_CX}
        centerZ={-CORNER_CZ}
        startAngle={Math.PI / 2}
        endAngle={Math.PI}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
      />
      <MorumbisCornerBowl
        centerX={-CORNER_CX}
        centerZ={-CORNER_CZ}
        startAngle={Math.PI}
        endAngle={(Math.PI * 3) / 2}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
      />
      <MorumbisCornerBowl
        centerX={-CORNER_CX}
        centerZ={CORNER_CZ}
        startAngle={(Math.PI * 3) / 2}
        endAngle={Math.PI * 2}
        seatPalette={seatPalette}
        concreteColor={concreteColor}
        hasRoof={hasRoof}
        roofColor={roofColor}
      />

      {/* Telões 3D sincronizados no Norte e no Sul */}
      <StadiumScoreboard3D
        position={[0, 31.0, -94]}
        rotationY={0}
        matchState={matchState}
        stadium={stadium}
      />
      <StadiumScoreboard3D
        position={[0, 31.0, 94]}
        rotationY={Math.PI}
        matchState={matchState}
        stadium={stadium}
      />

      <MatchBall isRunning={matchState.isRunning} activeAlert={matchState.activeAlert} />
      <EventReaction3D activeAlert={matchState.activeAlert} />
    </group>
  );
}

/**
 * Bola animada em campo que se movimenta suavemente durante a partida simulada.
 */
function MatchBall({ isRunning, activeAlert }) {
  const ballRef = useRef();
  const targetRef = useRef(new THREE.Vector3(0, 0.28, 0));

  useEffect(() => {
    if (activeAlert?.scenePosition) {
      targetRef.current.set(
        THREE.MathUtils.clamp(activeAlert.scenePosition[0], -32, 32),
        0.28,
        THREE.MathUtils.clamp(activeAlert.scenePosition[2], -50, 50)
      );
    }
  }, [activeAlert]);

  useFrame(({ clock }, delta) => {
    if (!ballRef.current) return;
    if (activeAlert) {
      ballRef.current.position.lerp(targetRef.current, 1 - Math.exp(-5 * delta));
      ballRef.current.position.y = 0.28 + Math.abs(Math.sin(clock.elapsedTime * 6)) * 0.65;
    } else if (isRunning) {
      const t = clock.elapsedTime * 0.45;
      const x = Math.sin(t * 1.3) * 18 + Math.cos(t * 0.7) * 6;
      const z = Math.cos(t * 0.9) * 28 + Math.sin(t * 1.7) * 8;
      targetRef.current.set(x, 0.28, z);
      ballRef.current.position.lerp(targetRef.current, 1 - Math.exp(-2 * delta));
      ballRef.current.rotation.x += delta * 2.5;
      ballRef.current.rotation.z += delta * 1.8;
    }
  });

  return (
    <mesh ref={ballRef} position={[0, 0.28, 0]} castShadow>
      <sphereGeometry args={[0.28, 16, 16]} />
      <meshStandardMaterial color="#ffffff" roughness={0.35} />
    </mesh>
  );
}

/**
 * Efeito visual 3D na cena quando um evento importante acontece (Gol, Escanteio, Cartão, etc.).
 */
function EventReaction3D({ activeAlert }) {
  const ringRef = useRef();
  const spriteRef = useRef();

  const spriteTex = useMemo(() => {
    if (!activeAlert) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(9, 9, 11, 0.92)';
    ctx.beginPath();
    ctx.roundRect(12, 16, 488, 128, 28);
    ctx.fill();

    ctx.lineWidth = 8;
    ctx.strokeStyle = activeAlert.alertColor || '#dc2626';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${activeAlert.icon} ${activeAlert.title}`, 256, 82);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [activeAlert]);

  useFrame(({ clock }) => {
    if (!activeAlert) return;
    const t = clock.elapsedTime;
    if (ringRef.current) {
      const scale = 1 + ((t * 1.4) % 1) * 2.6;
      ringRef.current.scale.set(scale, scale, 1);
    }
    if (spriteRef.current) {
      spriteRef.current.position.y = 6.5 + Math.sin(t * 3.5) * 0.55;
    }
  });

  if (!activeAlert || !spriteTex) return null;

  const [ex, , ez] = activeAlert.scenePosition || [0, 0, 0];
  const color = activeAlert.alertColor || '#dc2626';

  return (
    <group position={[ex, 0.08, ez]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 2.2, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 8, 0]}>
        <cylinderGeometry args={[0.18, 1.4, 16, 16, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      <sprite ref={spriteRef} position={[0, 6.5, 0]} scale={[14, 4.4, 1]}>
        <spriteMaterial map={spriteTex} transparent depthTest={false} />
      </sprite>
    </group>
  );
}

/**
 * Carregador preparado para futuro arquivo .glb externo do Morumbis via useGLTF.
 */
function ExternalStadiumGLTF({ url }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

function StadiumModel({ stadiumModelUrl, selectedSeat, matchState, stadium }) {
  if (stadiumModelUrl) {
    return (
      <Suspense
        fallback={
          <MorumbisProceduralStadium
            selectedSeat={selectedSeat}
            matchState={matchState}
            stadium={stadium}
          />
        }
      >
        <ExternalStadiumGLTF url={stadiumModelUrl} />
      </Suspense>
    );
  }

  return (
    <MorumbisProceduralStadium
      selectedSeat={selectedSeat}
      matchState={matchState}
      stadium={stadium}
    />
  );
}

/**
 * Controlador de câmera por assento com transição suave e limites de rotação.
 */
function SeatCameraController({ selectedSeat, resetLookSignal, debugMode, onCameraDebugUpdate }) {
  const { camera, gl } = useThree();

  const currentPosRef = useRef(new THREE.Vector3(...selectedSeat.posicao));
  const currentTargetRef = useRef(new THREE.Vector3(...selectedSeat.alvo));
  const desiredPosRef = useRef(new THREE.Vector3(...selectedSeat.posicao));
  const desiredTargetRef = useRef(new THREE.Vector3(...selectedSeat.alvo));
  const desiredFovRef = useRef(selectedSeat.fov);
  const currentFovRef = useRef(selectedSeat.fov);

  const lookOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const targetLookOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, pointerId: null });
  const debugTimerRef = useRef(0);

  useEffect(() => {
    desiredPosRef.current.set(...selectedSeat.posicao);
    desiredTargetRef.current.set(...selectedSeat.alvo);
    desiredFovRef.current = selectedSeat.fov;
    targetLookOffsetRef.current = { yaw: 0, pitch: 0 };
  }, [selectedSeat]);

  useEffect(() => {
    if (resetLookSignal > 0) {
      targetLookOffsetRef.current = { yaw: 0, pitch: 0 };
      desiredFovRef.current = selectedSeat.fov;
    }
  }, [resetLookSignal, selectedSeat.fov]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragRef.current = {
        active: true,
        lastX: e.clientX,
        lastY: e.clientY,
        pointerId: e.pointerId,
      };
      dom.style.cursor = 'grabbing';
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignora caso pointerCapture não esteja disponível
      }
    };

    const onPointerMove = (e) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;

      const sensitivity = e.pointerType === 'touch' ? 0.0042 : 0.0032;
      targetLookOffsetRef.current.yaw = THREE.MathUtils.clamp(
        targetLookOffsetRef.current.yaw + dx * sensitivity,
        -0.75,
        0.75
      );
      targetLookOffsetRef.current.pitch = THREE.MathUtils.clamp(
        targetLookOffsetRef.current.pitch + dy * sensitivity,
        -0.36,
        0.42
      );
    };

    const endDrag = (e) => {
      if (dragRef.current.pointerId !== null && e.pointerId !== dragRef.current.pointerId) return;
      dragRef.current.active = false;
      dragRef.current.pointerId = null;
      dom.style.cursor = 'grab';
    };

    const onWheel = (e) => {
      e.preventDefault();
      desiredFovRef.current = THREE.MathUtils.clamp(
        desiredFovRef.current + e.deltaY * 0.02,
        36,
        64
      );
    };

    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', endDrag);
      dom.removeEventListener('pointercancel', endDrag);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const posAlpha = 1 - Math.exp(-4.2 * dt);
    const lookAlpha = 1 - Math.exp(-10 * dt);

    currentPosRef.current.lerp(desiredPosRef.current, posAlpha);
    currentTargetRef.current.lerp(desiredTargetRef.current, posAlpha);

    const dist = currentPosRef.current.distanceTo(desiredPosRef.current);
    const transitionLift = Math.min(dist * 0.06, 5.5);

    lookOffsetRef.current.yaw = THREE.MathUtils.lerp(
      lookOffsetRef.current.yaw,
      targetLookOffsetRef.current.yaw,
      lookAlpha
    );
    lookOffsetRef.current.pitch = THREE.MathUtils.lerp(
      lookOffsetRef.current.pitch,
      targetLookOffsetRef.current.pitch,
      lookAlpha
    );

    currentFovRef.current = THREE.MathUtils.lerp(
      currentFovRef.current,
      desiredFovRef.current,
      posAlpha
    );

    camera.position.set(
      currentPosRef.current.x,
      currentPosRef.current.y + transitionLift,
      currentPosRef.current.z
    );

    const dir = currentTargetRef.current.clone().sub(camera.position);
    if (dir.lengthSq() > 0.0001) {
      dir.normalize();
      const baseYaw = Math.atan2(-dir.x, -dir.z);
      const basePitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.94, 0.94));

      camera.rotation.order = 'YXZ';
      camera.rotation.set(
        THREE.MathUtils.clamp(basePitch + lookOffsetRef.current.pitch, -1.15, 0.65),
        baseYaw + lookOffsetRef.current.yaw,
        0
      );
    }

    if (Math.abs(camera.fov - currentFovRef.current) > 0.02) {
      camera.fov = currentFovRef.current;
      camera.updateProjectionMatrix();
    }

    if (debugMode && onCameraDebugUpdate) {
      debugTimerRef.current += dt;
      if (debugTimerRef.current >= 0.1) {
        debugTimerRef.current = 0;
        onCameraDebugUpdate({
          x: Number(camera.position.x.toFixed(2)),
          y: Number(camera.position.y.toFixed(2)),
          z: Number(camera.position.z.toFixed(2)),
          fov: Math.round(camera.fov),
          yawDeg: Math.round(THREE.MathUtils.radToDeg(lookOffsetRef.current.yaw)),
          pitchDeg: Math.round(THREE.MathUtils.radToDeg(lookOffsetRef.current.pitch)),
        });
      }
    }
  });

  return null;
}

export default function StadiumScene({
  stadium,
  selectedSeat,
  matchState,
  resetLookSignal,
  debugMode,
  onCameraDebugUpdate,
  stadiumModelUrl = null,
}) {
  return (
    <div className="scene-container">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: selectedSeat.posicao,
          fov: selectedSeat.fov,
          near: 0.3,
          far: 450,
        }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#07090f']} />
        <fog attach="fog" args={['#07090f', 140, 320]} />

        <ambientLight intensity={0.78} color="#e2e8f0" />
        <hemisphereLight args={['#93c5fd', '#1e293b', 0.65]} />
        <directionalLight
          position={[48, 76, 38]}
          intensity={1.75}
          color="#fffbeb"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={10}
          shadow-camera-far={220}
          shadow-camera-left={-75}
          shadow-camera-right={75}
          shadow-camera-top={75}
          shadow-camera-bottom={-75}
        />
        <pointLight position={[0, 42, 0]} intensity={1.2} distance={175} color="#f8fafc" />

        <StadiumModel
          stadiumModelUrl={stadiumModelUrl}
          selectedSeat={selectedSeat}
          matchState={matchState}
          stadium={stadium}
        />

        <SeatCameraController
          selectedSeat={selectedSeat}
          resetLookSignal={resetLookSignal}
          debugMode={debugMode}
          onCameraDebugUpdate={onCameraDebugUpdate}
        />
      </Canvas>
    </div>
  );
}
