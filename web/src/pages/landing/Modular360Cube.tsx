import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RollingPillButton } from './PaymarkPrimitives';
import { SlideReveal } from './LandingShowcaseSections';

type Axis = 'x' | 'y' | 'z';
type ModuleGroup = 'pos' | 'fiscal' | 'bi' | 'multi';

const MODULE_TABS: {
  id: ModuleGroup;
  label: string;
  detail: string;
  axis: Axis;
  layer: -1 | 0 | 1;
}[] = [
  {
    id: 'pos',
    label: 'POS e Inventario',
    detail: 'Mostrador web y Android offline, control de lotes FIFO/FEFO, cajas y códigos de barras.',
    axis: 'y',
    layer: 1,
  },
  {
    id: 'fiscal',
    label: 'DIAN y Wompi',
    detail: 'Facturación electrónica UBL 2.1 o Factus API y cobros automáticos por PSE, Nequi y Bre-B.',
    axis: 'x',
    layer: 1,
  },
  {
    id: 'bi',
    label: 'Analítica BI e IA',
    detail: 'Constructor visual de reportes cruzados, utilidad real por lote y Copiloto IA.',
    axis: 'z',
    layer: 1,
  },
  {
    id: 'multi',
    label: 'Multi-Sede y B2B',
    detail: 'Hasta 25 sedes independientes, Portal de Clientes B2B y respaldos propios SQL/ZIP.',
    axis: 'y',
    layer: -1,
  },
];

function easeInOutQuint(t: number): number {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

/** Genera mapas PBR procedurales de alta resolución (512x512) para acabados metálicos reales. */
function createProceduralTextures() {
  const disposables: THREE.Texture[] = [];

  const makeCanvas = (size = 512) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  };

  // 1. Aluminio anodizado micro-granulado (bead-blasted como MacBook Space Black)
  const grainCanvas = makeCanvas(512);
  const gCtx = grainCanvas.getContext('2d')!;
  const gImg = gCtx.createImageData(512, 512);
  for (let i = 0; i < gImg.data.length; i += 4) {
    const v = 116 + Math.floor(Math.random() * 28);
    gImg.data[i] = v;
    gImg.data[i + 1] = v;
    gImg.data[i + 2] = v;
    gImg.data[i + 3] = 255;
  }
  gCtx.putImageData(gImg, 0, 0);
  const grainTex = new THREE.CanvasTexture(grainCanvas);
  grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
  disposables.push(grainTex);

  // 2. Malla metálica micro-perforada (bump + color oscuro en hoyuelos, estilo Resend / Mac Pro)
  const perfBumpCanvas = makeCanvas(512);
  const pbCtx = perfBumpCanvas.getContext('2d')!;
  pbCtx.fillStyle = '#e6e6e6';
  pbCtx.fillRect(0, 0, 512, 512);

  const perfColorCanvas = makeCanvas(512);
  const pcCtx = perfColorCanvas.getContext('2d')!;
  pcCtx.fillStyle = '#181c24';
  pcCtx.fillRect(0, 0, 512, 512);

  const grid = 16;
  const margin = 52;
  const step = (512 - margin * 2) / (grid - 1);
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const x = margin + c * step;
      const y = margin + r * step;

      // Borde sutil elevado alrededor del orificio en bumpMap
      const grad = pbCtx.createRadialGradient(x, y, 2, x, y, step * 0.34);
      grad.addColorStop(0, '#0a0a0a');
      grad.addColorStop(0.62, '#1a1a1a');
      grad.addColorStop(0.85, '#ffffff');
      grad.addColorStop(1, '#e6e6e6');
      pbCtx.fillStyle = grad;
      pbCtx.beginPath();
      pbCtx.arc(x, y, step * 0.34, 0, Math.PI * 2);
      pbCtx.fill();

      pcCtx.fillStyle = '#050609';
      pcCtx.beginPath();
      pcCtx.arc(x, y, step * 0.25, 0, Math.PI * 2);
      pcCtx.fill();
    }
  }
  const perfBumpTex = new THREE.CanvasTexture(perfBumpCanvas);
  const perfColorTex = new THREE.CanvasTexture(perfColorCanvas);
  perfColorTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(perfBumpTex, perfColorTex);

  // 3. Titanio / Acero cepillado direccional (hairline brushed metal)
  const brushCanvas = makeCanvas(512);
  const bCtx = brushCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const shade = 105 + Math.floor(Math.random() * 48);
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(0, y, 512, 1);
  }
  // Micro-rayas horizontales finas
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * 512;
    const x = Math.random() * 512;
    const len = 40 + Math.random() * 180;
    const bright = Math.random() > 0.5 ? 175 : 75;
    bCtx.fillStyle = `rgba(${bright},${bright},${bright},0.35)`;
    bCtx.fillRect(x, y, len, 1);
  }
  const brushTex = new THREE.CanvasTexture(brushCanvas);
  brushTex.wrapS = brushTex.wrapT = THREE.RepeatWrapping;
  disposables.push(brushTex);

  // 4. Pieza mecanizada CNC con anillos concéntricos + grabado láser sutil "360" (alusivo a autopartes/precisión)
  const latheCanvas = makeCanvas(512);
  const lCtx = latheCanvas.getContext('2d')!;
  lCtx.fillStyle = '#808080';
  lCtx.fillRect(0, 0, 512, 512);
  for (let radius = 14; radius < 240; radius += 3.5) {
    const v = 110 + Math.floor(Math.sin(radius * 0.9) * 26);
    lCtx.strokeStyle = `rgb(${v},${v},${v})`;
    lCtx.lineWidth = 1.4;
    lCtx.beginPath();
    lCtx.arc(256, 256, radius, 0, Math.PI * 2);
    lCtx.stroke();
  }
  // Borde mecanizado interior
  lCtx.strokeStyle = '#c8c8c8';
  lCtx.lineWidth = 4;
  lCtx.strokeRect(42, 42, 428, 428);
  // Grabado láser metálico ultra-sobrio (solo textura bump, sin colores neón)
  lCtx.font = '600 72px ui-sans-serif, system-ui, -apple-system, sans-serif';
  lCtx.textAlign = 'center';
  lCtx.textBaseline = 'middle';
  lCtx.fillStyle = '#242424';
  lCtx.fillText('360', 256, 258);
  const latheTex = new THREE.CanvasTexture(latheCanvas);
  disposables.push(latheTex);

  return {
    grainTex,
    perfBumpTex,
    perfColorTex,
    brushTex,
    latheTex,
    dispose: () => disposables.forEach((t) => t.dispose()),
  };
}

function PBRCubeViewport({
  triggerSignal,
}: {
  triggerSignal: { id: number; axis: Axis; layer: -1 | 0 | 1 } | null;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const queueTwistRef = useRef<((axis: Axis, layer: -1 | 0 | 1) => void) | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!triggerSignal) return;
    queueTwistRef.current?.(triggerSignal.axis, triggerSignal.layer);
  }, [triggerSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Entorno HDR de estudio fotográfico (reflejos reales en biseles metálicos)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Iluminación de estudio de producto (3 puntos limpios, sin saturación artificial)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(-5, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5fe, 1.35);
    rimLight.position.set(7, -3, -6);
    scene.add(rimLight);

    const topFill = new THREE.DirectionalLight(0xdbeafe, 0.75);
    topFill.position.set(2, 8, 2);
    scene.add(topFill);

    const bottomBounce = new THREE.AmbientLight(0x1e293b, 0.35);
    scene.add(bottomBounce);

    // Texturas PBR procedurales
    const textures = createProceduralTextures();

    // Materiales físicos táctiles (negro anodizado, perforado, titanio cepillado, obsidiana pulida, aluminio azul abisal)
    const matAnodized = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#131720'),
      metalness: 0.78,
      roughness: 0.38,
      bumpMap: textures.grainTex,
      bumpScale: 0.008,
      roughnessMap: textures.grainTex,
      clearcoat: 0.18,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.95,
    });

    const matPerforated = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1b202b'),
      map: textures.perfColorTex,
      metalness: 0.86,
      roughness: 0.32,
      bumpMap: textures.perfBumpTex,
      bumpScale: 0.032,
      clearcoat: 0.12,
      envMapIntensity: 1.05,
    });

    const matBrushed = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1c2230'),
      metalness: 0.92,
      roughness: 0.27,
      bumpMap: textures.brushTex,
      bumpScale: 0.014,
      roughnessMap: textures.brushTex,
      clearcoat: 0.22,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.15,
    });

    const matObsidian = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#090c12'),
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.25,
    });

    const matMachined360 = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#112344'),
      metalness: 0.88,
      roughness: 0.26,
      bumpMap: textures.latheTex,
      bumpScale: 0.022,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.2,
    });

    const matInnerCore = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#04060a'),
      metalness: 0.4,
      roughness: 0.75,
    });

    const materialPool = [matAnodized, matPerforated, matBrushed, matObsidian];

    // Geometría física con biseles redondeados reales en 3D
    const cubieGeo = new RoundedBoxGeometry(0.955, 0.955, 0.955, 5, 0.085);
    const coreGeo = new THREE.BoxGeometry(2.15, 2.15, 2.15);

    const rig = new THREE.Group();
    scene.add(rig);

    const cubeRoot = new THREE.Group();
    rig.add(cubeRoot);

    const pivotGroup = new THREE.Group();
    cubeRoot.add(pivotGroup);

    // Núcleo interno negro sólido para que nunca haya huecos al girar una capa 45°
    const innerCore = new THREE.Mesh(coreGeo, matInnerCore);
    cubeRoot.add(innerCore);

    interface CubieNode {
      mesh: THREE.Mesh;
      gx: number;
      gy: number;
      gz: number;
    }

    const cubies: CubieNode[] = [];
    const spacing = 1.015;

    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          if (gx === 0 && gy === 0 && gz === 0) continue;

          const isCenterFace =
            (Math.abs(gx) + Math.abs(gy) + Math.abs(gz) === 1) &&
            (gz === 1 || gx === 1 || gy === 1);

          const idx = Math.abs(gx * 5 + gy * 11 + gz * 17) % materialPool.length;
          const chosenMat = isCenterFace ? matMachined360 : materialPool[idx];

          const mesh = new THREE.Mesh(cubieGeo, chosenMat);
          mesh.position.set(gx * spacing, gy * spacing, gz * spacing);
          cubeRoot.add(mesh);
          cubies.push({ mesh, gx, gy, gz });
        }
      }
    }

    // Orientación inicial cinematográfica tipo Resend (isométrica inclinada)
    rig.rotation.set(0.48, -0.68, 0.14);

    // Estado de giros de capa tipo Rubik
    interface TwistState {
      axis: Axis;
      layer: -1 | 0 | 1;
      dir: 1 | -1;
      nodes: CubieNode[];
      startTime: number;
      duration: number;
    }

    let activeTwist: TwistState | null = null;
    let pendingTwist: { axis: Axis; layer: -1 | 0 | 1 } | null = null;
    let lastTwistEnd = performance.now() - 400;
    let lastAxis: Axis = 'y';

    const startTwist = (axis: Axis, layer: -1 | 0 | 1, now: number, duration = 1150) => {
      if (activeTwist) return;
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const nodes = cubies.filter((c) =>
        axis === 'x' ? c.gx === layer : axis === 'y' ? c.gy === layer : c.gz === layer
      );
      pivotGroup.rotation.set(0, 0, 0);
      pivotGroup.position.set(0, 0, 0);
      pivotGroup.updateMatrixWorld(true);
      for (const n of nodes) {
        pivotGroup.attach(n.mesh);
      }
      activeTwist = { axis, layer, dir, nodes, startTime: now, duration };
      lastAxis = axis;
    };

    const finishTwist = (tw: TwistState) => {
      const targetAngle = (Math.PI / 2) * tw.dir;
      pivotGroup.rotation[tw.axis] = targetAngle;
      pivotGroup.updateMatrixWorld(true);
      cubeRoot.updateMatrixWorld(true);

      for (const n of tw.nodes) {
        cubeRoot.attach(n.mesh);
        // Alinear a grilla discreta exacta para cero deriva acumulativa
        const nx = Math.round(n.mesh.position.x / spacing);
        const ny = Math.round(n.mesh.position.y / spacing);
        const nz = Math.round(n.mesh.position.z / spacing);
        n.gx = Math.max(-1, Math.min(1, nx));
        n.gy = Math.max(-1, Math.min(1, ny));
        n.gz = Math.max(-1, Math.min(1, nz));
        n.mesh.position.set(n.gx * spacing, n.gy * spacing, n.gz * spacing);

        // Snap de rotación a múltiplos exactos de 90°
        const euler = new THREE.Euler().setFromQuaternion(n.mesh.quaternion, 'XYZ');
        const snap = (r: number) => Math.round(r / (Math.PI / 2)) * (Math.PI / 2);
        n.mesh.quaternion.setFromEuler(new THREE.Euler(snap(euler.x), snap(euler.y), snap(euler.z), 'XYZ'));
      }
      pivotGroup.rotation.set(0, 0, 0);
    };

    queueTwistRef.current = (axis, layer) => {
      if (!activeTwist) {
        startTwist(axis, layer, performance.now(), 950);
      } else {
        pendingTwist = { axis, layer };
      }
    };

    // Interacción con mouse/dedo (órbita libre con inercia)
    let isPointerDown = false;
    let prevX = 0;
    let prevY = 0;
    let rotVelY = 0.16;
    let rotVelX = 0;
    let isVisible = true;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      setDragging(true);
      prevX = e.clientX;
      prevY = e.clientY;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;

      rig.rotation.y += dx * 0.008;
      rig.rotation.x = Math.max(-1.2, Math.min(1.2, rig.rotation.x + dy * 0.008));
      rotVelY = dx * 0.12;
      rotVelX = dy * 0.12;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      setDragging(false);
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let prevTs = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) {
        prevTs = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      if (!isPointerDown) {
        rig.rotation.y += rotVelY * dt;
        rig.rotation.x += rotVelX * dt;
        rotVelY += (0.17 - rotVelY) * Math.min(1, dt * 2.2);
        rotVelX *= Math.pow(0.08, dt);
        const gentlePitch = 0.46 + Math.sin(now * 0.00045) * 0.12;
        rig.rotation.x += (gentlePitch - rig.rotation.x) * Math.min(1, dt * 1.1);
      }

      rig.position.y = Math.sin(now * 0.001) * 0.11;

      if (activeTwist) {
        const rawT = (now - activeTwist.startTime) / activeTwist.duration;
        if (rawT >= 1) {
          finishTwist(activeTwist);
          activeTwist = null;
          lastTwistEnd = now;
          if (pendingTwist) {
            const next = pendingTwist;
            pendingTwist = null;
            startTwist(next.axis, next.layer, now, 950);
          }
        } else {
          const eased = easeInOutQuint(Math.max(0, rawT));
          pivotGroup.rotation[activeTwist.axis] = (Math.PI / 2) * activeTwist.dir * eased;
        }
      } else if (now - lastTwistEnd > 1550) {
        const axes: Axis[] = (['x', 'y', 'z'] as Axis[]).filter((a) => a !== lastAxis);
        const axis = axes[Math.floor(Math.random() * axes.length)];
        const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
        const layer = layers[Math.floor(Math.random() * layers.length)];
        startTwist(axis, layer, now, 1180);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      queueTwistRef.current = null;

      cubieGeo.dispose();
      coreGeo.dispose();
      matAnodized.dispose();
      matPerforated.dispose();
      matBrushed.dispose();
      matObsidian.dispose();
      matMachined360.dispose();
      matInnerCore.dispose();
      textures.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`w-full h-[360px] sm:h-[440px] lg:h-[500px] touch-none select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Cubo modular 3D físico de 360PARTES"
    />
  );
}

export function ModularCubeShowcase() {
  const [activeGroup, setActiveGroup] = useState<ModuleGroup>('pos');
  const [triggerSignal, setTriggerSignal] = useState<{
    id: number;
    axis: Axis;
    layer: -1 | 0 | 1;
  } | null>(null);

  const activeTab = MODULE_TABS.find((t) => t.id === activeGroup) || MODULE_TABS[0];

  const handleSelect = (tab: (typeof MODULE_TABS)[number]) => {
    setActiveGroup(tab.id);
    setTriggerSignal({ id: Date.now(), axis: tab.axis, layer: tab.layer });
  };

  return (
    <section className="relative py-20 lg:py-28 bg-[#06080D] overflow-hidden border-y border-white/[0.06]">
      {/* Luz de estudio muy tenue y realista (sin neón saturado) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[6%] -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-white/[0.03] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[-10%] w-[780px] h-[160px] -rotate-6 bg-gradient-to-r from-transparent via-white/[0.035] to-transparent blur-[48px]"
      />

      <div className="relative z-10 max-w-[1262px] mx-auto px-4 md:px-5 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Izquierda: Editorial sobrio y minimalista estilo Resend */}
          <SlideReveal direction="left" distance={84} className="lg:col-span-6 space-y-6">
            <div className="text-[12px] font-mono uppercase tracking-[0.18em] text-white/45">
              Arquitectura Modular · 360PARTES
            </div>

            <h2 className="font-landing text-[38px] sm:text-[50px] lg:text-[56px] font-medium tracking-[-0.03em] leading-[1.05] text-white">
              Un sistema que encaja al tamaño de tu negocio
            </h2>

            <p className="text-[16px] text-[#9BA5B8] leading-[1.6] max-w-[490px]">
              Activa únicamente los módulos que necesitas hoy y suma sucursales, facturación DIAN,
              pagos Wompi o analítica BI conforme creces, sin migrar tus datos.
            </p>

            {/* Selector minimalista de capas (hairline borders, cero look artificial) */}
            <div className="flex flex-wrap gap-2 pt-1">
              {MODULE_TABS.map((tab) => {
                const isActive = tab.id === activeGroup;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-no-auto-icon="true"
                    onClick={() => handleSelect(tab)}
                    className={`px-3.5 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#080B12] border-white'
                        : 'bg-white/[0.03] text-white/70 border-white/[0.10] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-[14px] text-white/65 min-h-[42px] max-w-[480px] leading-relaxed">
              {activeTab.detail}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <RollingPillButton to="/registro" label="Armar mi plataforma" size="lg" />
              <span className="text-[12px] text-white/35">
                Arrastra el cubo para rotarlo en 360°
              </span>
            </div>
          </SlideReveal>

          {/* Derecha: Cubo PBR 3D WebGL real con materiales físicos de estudio */}
          <SlideReveal direction="right" distance={84} delay={90} className="lg:col-span-6 relative">
            <PBRCubeViewport triggerSignal={triggerSignal} />
          </SlideReveal>
        </div>
      </div>
    </section>
  );
}

export default ModularCubeShowcase;
