import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { formatMatchClock, getMatchPeriod } from '../data/initialMatch';
import {
  CityHorizon,
  ProfessionalStadiumBowl,
  SkyDome,
} from './StadiumArchitecture';

/**
 * Desenha o conteúdo do Telão 3D em um Canvas2D e atualiza a textura.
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

  ctx.strokeStyle = activeAlert ? activeAlert.alertColor || accent : accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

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

  ctx.fillStyle = teams.home.color;
  ctx.fillRect(44, midY - 48, 18, 96);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 52px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(teams.home.shortName, 82, midY - 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(teams.home.name, 82, midY + 34);

  ctx.fillStyle = '#09090b';
  ctx.fillRect(w / 2 - 140, midY - 62, 280, 124);
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 4;
  ctx.strokeRect(w / 2 - 140, midY - 62, 280, 124);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${score.home}  x  ${score.away}`, w / 2, midY + 4);

  ctx.fillStyle = teams.away.color;
  ctx.fillRect(w - 64, midY - 48, 16, 96);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 52px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(teams.away.shortName, w - 82, midY - 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(teams.away.name, w - 82, midY + 34);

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
 * Telão 3D sincronizado no Norte e no Sul do estádio.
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
      <mesh position={[-10, -5.8, -0.5]}>
        <boxGeometry args={[0.9, 2.8, 0.7]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[10, -5.8, -0.5]}>
        <boxGeometry args={[0.9, 2.8, 0.7]} />
        <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[26.4, 8.8]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.85}
          roughness={0.35}
        />
      </mesh>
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
 * Carregador preparado para futuro arquivo .glb externo via useGLTF.
 */
function ExternalStadiumGLTF({ url }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

function StadiumModel({ stadiumModelUrl, selectedSeat, matchState, stadium, timeOfDay }) {
  const procedural = (
    <group>
      <ProfessionalStadiumBowl
        stadium={stadium}
        selectedSeat={selectedSeat}
        matchState={matchState}
        timeOfDay={timeOfDay}
      />
      <StadiumScoreboard3D
        position={[0, 30.5, -108.5]}
        rotationY={0}
        matchState={matchState}
        stadium={stadium}
      />
      <StadiumScoreboard3D
        position={[0, 30.5, 108.5]}
        rotationY={Math.PI}
        matchState={matchState}
        stadium={stadium}
      />
      <MatchBall isRunning={matchState.isRunning} activeAlert={matchState.activeAlert} />
      <EventReaction3D activeAlert={matchState.activeAlert} />
    </group>
  );

  if (stadiumModelUrl) {
    return (
      <Suspense fallback={procedural}>
        <ExternalStadiumGLTF url={stadiumModelUrl} />
      </Suspense>
    );
  }

  return procedural;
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
        -0.8,
        0.8
      );
      targetLookOffsetRef.current.pitch = THREE.MathUtils.clamp(
        targetLookOffsetRef.current.pitch + dy * sensitivity,
        -0.38,
        0.45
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
        38,
        68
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
    const transitionLift = Math.min(dist * 0.055, 5.5);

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
  timeOfDay = 'day',
  stadiumModelUrl = null,
}) {
  const isDay = timeOfDay === 'day';

  return (
    <div className="scene-container">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: selectedSeat.posicao,
          fov: selectedSeat.fov,
          near: 0.3,
          far: 550,
        }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <color attach="background" args={[isDay ? '#38bdf8' : '#050914']} />
        <fog attach="fog" args={[isDay ? '#bae6fd' : '#050914', 180, 420]} />

        <SkyDome timeOfDay={timeOfDay} />
        <CityHorizon timeOfDay={timeOfDay} />

        {/* Iluminação de estádio Dia Ensolarado vs Noite */}
        <ambientLight intensity={isDay ? 0.85 : 0.45} color={isDay ? '#f0f9ff' : '#cbd5e1'} />
        <hemisphereLight
          args={[isDay ? '#7dd3fc' : '#60a5fa', isDay ? '#3f6212' : '#0f172a', isDay ? 0.75 : 0.4]}
        />
        <directionalLight
          position={isDay ? [65, 95, 50] : [48, 76, 38]}
          intensity={isDay ? 2.25 : 1.35}
          color={isDay ? '#fffbeb' : '#e0f2fe'}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={10}
          shadow-camera-far={260}
          shadow-camera-left={-95}
          shadow-camera-right={95}
          shadow-camera-top={115}
          shadow-camera-bottom={-115}
        />
        <pointLight
          position={[0, 48, 0]}
          intensity={isDay ? 0.35 : 1.45}
          distance={200}
          color="#f8fafc"
        />

        <StadiumModel
          stadiumModelUrl={stadiumModelUrl}
          selectedSeat={selectedSeat}
          matchState={matchState}
          stadium={stadium}
          timeOfDay={timeOfDay}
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
