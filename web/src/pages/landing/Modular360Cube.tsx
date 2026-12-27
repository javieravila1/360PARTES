import { useEffect, useRef, useState } from 'react';
import { BlurReveal, RollingPillButton } from './PaymarkPrimitives';

type Axis = 'x' | 'y' | 'z';
type SurfaceKind = 'matte' | 'perf' | 'brushed' | 'circuit';
type ModuleGroup = 'pos' | 'fiscal' | 'bi' | 'multi';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type Mat3 = [
  number, number, number,
  number, number, number,
  number, number, number
];

interface FaceSpec {
  localNormal: Vec3;
  verts: [Vec3, Vec3, Vec3, Vec3];
  surface: SurfaceKind;
  badge?: string;
  group?: ModuleGroup;
}

interface Cubie {
  gx: number; // -1, 0, 1
  gy: number; // -1, 0, 1
  gz: number; // -1, 0, 1
  rot: Mat3;
  faces: FaceSpec[];
}

interface ActiveTwist {
  axis: Axis;
  layer: -1 | 0 | 1;
  dir: 1 | -1;
  startTime: number;
  duration: number;
}

const IDENTITY_MAT: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const MODULE_PILLS: {
  id: ModuleGroup;
  label: string;
  tagline: string;
  axis: Axis;
  layer: -1 | 0 | 1;
  accent: string;
}[] = [
  {
    id: 'pos',
    label: 'POS e Inventario',
    tagline: 'Mostrador offline, lotes FIFO/FEFO, códigos de barras y caja',
    axis: 'y',
    layer: -1,
    accent: '#38BDF8',
  },
  {
    id: 'fiscal',
    label: 'DIAN y Pagos Wompi',
    tagline: 'Facturación electrónica UBL 2.1, Factus API, PSE, Nequi y Bre-B',
    axis: 'x',
    layer: 1,
    accent: '#60A5FA',
  },
  {
    id: 'bi',
    label: 'Analítica BI e IA',
    tagline: 'Constructor visual de reportes, márgenes en vivo y Copiloto IA',
    axis: 'z',
    layer: 1,
    accent: '#818CF8',
  },
  {
    id: 'multi',
    label: 'Multi-Sede y B2B',
    tagline: 'Hasta 25 sucursales, Portal de Clientes B2B y respaldos SQL/ZIP',
    axis: 'y',
    layer: 1,
    accent: '#34D399',
  },
];

function mulMat3(a: Mat3, b: Mat3): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],

    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],

    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

function rotMatAxis(axis: Axis, rad: number): Mat3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  if (axis === 'x') {
    return [1, 0, 0, 0, c, -s, 0, s, c];
  }
  if (axis === 'y') {
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  }
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

function applyMat3(m: Mat3, v: Vec3): Vec3 {
  return {
    x: m[0] * v.x + m[1] * v.y + m[2] * v.z,
    y: m[3] * v.x + m[4] * v.y + m[5] * v.z,
    z: m[6] * v.x + m[7] * v.y + m[8] * v.z,
  };
}

function snapMat3(m: Mat3): Mat3 {
  return m.map((v) => {
    if (Math.abs(v) < 0.01) return 0;
    return v > 0 ? 1 : -1;
  }) as Mat3;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function buildInitialCubies(): Cubie[] {
  const half = 0.455; // Ligera separación entre cubitos para efecto biselado oscuro
  const baseFaces: { n: Vec3; v: [Vec3, Vec3, Vec3, Vec3] }[] = [
    {
      n: { x: 0, y: 0, z: 1 },
      v: [
        { x: -half, y: -half, z: half },
        { x: half, y: -half, z: half },
        { x: half, y: half, z: half },
        { x: -half, y: half, z: half },
      ],
    },
    {
      n: { x: 0, y: 0, z: -1 },
      v: [
        { x: half, y: -half, z: -half },
        { x: -half, y: -half, z: -half },
        { x: -half, y: half, z: -half },
        { x: half, y: half, z: -half },
      ],
    },
    {
      n: { x: 1, y: 0, z: 0 },
      v: [
        { x: half, y: -half, z: half },
        { x: half, y: -half, z: -half },
        { x: half, y: half, z: -half },
        { x: half, y: half, z: half },
      ],
    },
    {
      n: { x: -1, y: 0, z: 0 },
      v: [
        { x: -half, y: -half, z: -half },
        { x: -half, y: -half, z: half },
        { x: -half, y: half, z: half },
        { x: -half, y: half, z: -half },
      ],
    },
    {
      n: { x: 0, y: 1, z: 0 },
      v: [
        { x: -half, y: half, z: half },
        { x: half, y: half, z: half },
        { x: half, y: half, z: -half },
        { x: -half, y: half, z: -half },
      ],
    },
    {
      n: { x: 0, y: -1, z: 0 },
      v: [
        { x: -half, y: -half, z: -half },
        { x: half, y: -half, z: -half },
        { x: half, y: -half, z: half },
        { x: -half, y: -half, z: half },
      ],
    },
  ];

  // Etiquetas sutiles de módulos 360PARTES en caras exteriores selectas
  const badgeMap: Record<string, { badge: string; group: ModuleGroup }> = {
    '0,0,1:0,0,1': { badge: '360°', group: 'pos' },
    '-1,-1,1:0,0,1': { badge: 'POS', group: 'pos' },
    '1,0,1:0,0,1': { badge: 'DIAN', group: 'fiscal' },
    '0,1,1:0,0,1': { badge: 'BI', group: 'bi' },
    '1,-1,0:1,0,0': { badge: 'QR', group: 'fiscal' },
    '1,0,0:1,0,0': { badge: 'IA', group: 'bi' },
    '1,1,-1:1,0,0': { badge: 'B2B', group: 'multi' },
    '0,1,0:0,1,0': { badge: 'SQL', group: 'multi' },
    '-1,1,0:0,1,0': { badge: 'SKU', group: 'pos' },
    '0,0,-1:0,0,-1': { badge: '360°', group: 'multi' },
    '-1,0,0:-1,0,0': { badge: 'POS', group: 'pos' },
    '0,-1,0:0,-1,0': { badge: 'DIAN', group: 'fiscal' },
  };

  const surfaces: SurfaceKind[] = ['matte', 'perf', 'brushed', 'matte', 'circuit', 'perf'];
  const cubies: Cubie[] = [];

  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      for (let gz = -1; gz <= 1; gz++) {
        // Excluir el cubie central invisible (0,0,0) para rendimiento
        if (gx === 0 && gy === 0 && gz === 0) continue;

        const faces: FaceSpec[] = baseFaces.map((bf, fIdx) => {
          const isOuter =
            (bf.n.x === 1 && gx === 1) ||
            (bf.n.x === -1 && gx === -1) ||
            (bf.n.y === 1 && gy === 1) ||
            (bf.n.y === -1 && gy === -1) ||
            (bf.n.z === 1 && gz === 1) ||
            (bf.n.z === -1 && gz === -1);

          const key = `${gx},${gy},${gz}:${bf.n.x},${bf.n.y},${bf.n.z}`;
          const meta = isOuter ? badgeMap[key] : undefined;
          const hash = Math.abs(gx * 7 + gy * 13 + gz * 19 + fIdx * 5);
          return {
            localNormal: bf.n,
            verts: bf.v,
            surface: isOuter ? surfaces[hash % surfaces.length] : 'matte',
            badge: meta?.badge,
            group: meta?.group,
          };
        });

        cubies.push({
          gx,
          gy,
          gz,
          rot: [...IDENTITY_MAT] as Mat3,
          faces,
        });
      }
    }
  }
  return cubies;
}

function drawRoundedQuad(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  insetRatio = 0.055
) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const p1x = curr.x + (prev.x - curr.x) * insetRatio;
    const p1y = curr.y + (prev.y - curr.y) * insetRatio;
    const p2x = curr.x + (next.x - curr.x) * insetRatio;
    const p2y = curr.y + (next.y - curr.y) * insetRatio;
    if (i === 0) {
      ctx.moveTo(p1x, p1y);
    } else {
      ctx.lineTo(p1x, p1y);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

function bilinearPoint(
  pts: { x: number; y: number }[],
  u: number,
  v: number
): { x: number; y: number } {
  const topX = pts[0].x + (pts[1].x - pts[0].x) * u;
  const topY = pts[0].y + (pts[1].y - pts[0].y) * u;
  const botX = pts[3].x + (pts[2].x - pts[3].x) * u;
  const botY = pts[3].y + (pts[2].y - pts[3].y) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v,
  };
}

export function ModularCubeCanvas({
  activeGroup,
  triggerSignal,
}: {
  activeGroup: ModuleGroup;
  triggerSignal: { id: number; axis: Axis; layer: -1 | 0 | 1 } | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cubiesRef = useRef<Cubie[]>(buildInitialCubies());
  const twistRef = useRef<ActiveTwist | null>(null);
  const lastTwistEndRef = useRef<number>(0);
  const lastAxisRef = useRef<Axis>('y');

  // Rotación global del cubo + órbita interactiva con mouse/dedo
  const yawRef = useRef<number>(0.68);
  const pitchRef = useRef<number>(-0.46);
  const yawVelRef = useRef<number>(0.22);
  const pitchVelRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const lastPtrRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const visibleRef = useRef<boolean>(true);
  const activeGroupRef = useRef<ModuleGroup>(activeGroup);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    activeGroupRef.current = activeGroup;
  }, [activeGroup]);

  // Disparar giro de capa inmediato cuando el usuario hace clic en una píldora de módulo
  useEffect(() => {
    if (!triggerSignal) return;
    if (twistRef.current) return;
    twistRef.current = {
      axis: triggerSignal.axis,
      layer: triggerSignal.layer,
      dir: Math.random() > 0.5 ? 1 : -1,
      startTime: performance.now(),
      duration: 860,
    };
  }, [triggerSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let prevTime = performance.now();

    const commitTwist = (tw: ActiveTwist) => {
      const angle = (Math.PI / 2) * tw.dir;
      const rMat = rotMatAxis(tw.axis, angle);
      for (const c of cubiesRef.current) {
        const coord = tw.axis === 'x' ? c.gx : tw.axis === 'y' ? c.gy : c.gz;
        if (coord !== tw.layer) continue;
        const p = applyMat3(rMat, { x: c.gx, y: c.gy, z: c.gz });
        c.gx = Math.round(p.x);
        c.gy = Math.round(p.y);
        c.gz = Math.round(p.z);
        c.rot = snapMat3(mulMat3(rMat, c.rot));
      }
    };

    const scheduleNextTwist = (now: number) => {
      const axes: Axis[] = ['x', 'y', 'z'].filter((a) => a !== lastAxisRef.current) as Axis[];
      const axis = axes[Math.floor(Math.random() * axes.length)];
      lastAxisRef.current = axis;
      const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
      const layer = layers[Math.floor(Math.random() * layers.length)];
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      twistRef.current = {
        axis,
        layer,
        dir,
        startTime: now,
        duration: 980,
      };
    };

    // Luces direccionales normalizadas (key light blanca arriba-izquierda + rim light azul cobalto atrás-derecha)
    const keyLight: Vec3 = { x: -0.42, y: -0.58, z: 0.7 };
    const rimLight: Vec3 = { x: 0.72, y: 0.35, z: -0.59 };
    const halfVec: Vec3 = { x: -0.23, y: -0.32, z: 0.92 };

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!visibleRef.current) {
        prevTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      // Inercia y flotación continua del cubo
      if (!draggingRef.current) {
        yawRef.current += yawVelRef.current * dt;
        pitchRef.current += pitchVelRef.current * dt;
        // Converge suavemente a velocidad de rotación ambiental elegante
        yawVelRef.current += (0.24 - yawVelRef.current) * Math.min(1, dt * 2.4);
        pitchVelRef.current *= Math.pow(0.08, dt);
        const targetPitch = -0.44 + Math.sin(now * 0.00055) * 0.14;
        pitchRef.current += (targetPitch - pitchRef.current) * Math.min(1, dt * 1.4);
      }

      // Avance del giro de capa tipo Rubik
      let twistMat: Mat3 | null = null;
      const activeTwist = twistRef.current;
      if (activeTwist) {
        const rawT = (now - activeTwist.startTime) / activeTwist.duration;
        if (rawT >= 1) {
          commitTwist(activeTwist);
          twistRef.current = null;
          lastTwistEndRef.current = now;
        } else {
          const eased = easeInOutCubic(Math.max(0, rawT));
          twistMat = rotMatAxis(activeTwist.axis, (Math.PI / 2) * activeTwist.dir * eased);
        }
      } else if (now - lastTwistEndRef.current > 1350) {
        scheduleNextTwist(now);
      }

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      // Matriz global de cámara
      const globalRot = mulMat3(rotMatAxis('x', pitchRef.current), rotMatAxis('y', yawRef.current));
      const cameraDist = 7.4;
      const focal = Math.min(width, height) * 1.18;
      const cx = width * 0.5;
      const cy = height * 0.5 + Math.sin(now * 0.0011) * 5;
      const currentGroup = activeGroupRef.current;

      // Resplandor ambiental azul cobalto detrás del cubo
      const bgGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.min(width, height) * 0.48);
      bgGlow.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
      bgGlow.addColorStop(0.55, 'rgba(14, 165, 233, 0.08)');
      bgGlow.addColorStop(1, 'rgba(8, 11, 18, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      interface DrawFace {
        depth: number;
        pts: { x: number; y: number }[];
        normal: Vec3;
        spec: FaceSpec;
      }

      const drawList: DrawFace[] = [];

      for (const cubie of cubiesRef.current) {
        const inTwist =
          Boolean(activeTwist && twistMat) &&
          ((activeTwist!.axis === 'x' && cubie.gx === activeTwist!.layer) ||
            (activeTwist!.axis === 'y' && cubie.gy === activeTwist!.layer) ||
            (activeTwist!.axis === 'z' && cubie.gz === activeTwist!.layer));

        const cubieRot = inTwist && twistMat ? mulMat3(twistMat, cubie.rot) : cubie.rot;
        const centerLocal: Vec3 = { x: cubie.gx, y: cubie.gy, z: cubie.gz };
        const centerTwisted = inTwist && twistMat ? applyMat3(twistMat, centerLocal) : centerLocal;

        for (const face of cubie.faces) {
          const nWorld = applyMat3(globalRot, applyMat3(cubieRot, face.localNormal));
          // Backface culling (cámara mira hacia -Z; caras visibles tienen normal.z > 0)
          if (nWorld.z <= -0.05) continue;

          const pts: { x: number; y: number }[] = [];
          let sumZ = 0;

          for (const lv of face.verts) {
            const rv = applyMat3(cubieRot, lv);
            const world = applyMat3(globalRot, {
              x: centerTwisted.x + rv.x,
              y: centerTwisted.y + rv.y,
              z: centerTwisted.z + rv.z,
            });
            const zCam = cameraDist - world.z;
            const scale = focal / zCam;
            pts.push({
              x: cx + world.x * scale,
              y: cy + world.y * scale,
            });
            sumZ += world.z;
          }

          drawList.push({
            depth: sumZ * 0.25,
            pts,
            normal: nWorld,
            spec: face,
          });
        }
      }

      // Painter's algorithm: de atrás hacia adelante
      drawList.sort((a, b) => a.depth - b.depth);

      for (const item of drawList) {
        const { pts, normal, spec } = item;
        const diff = Math.max(0, normal.x * keyLight.x + normal.y * keyLight.y + normal.z * keyLight.z);
        const rim = Math.max(0, normal.x * rimLight.x + normal.y * rimLight.y + normal.z * rimLight.z);
        const specDot = Math.max(0, normal.x * halfVec.x + normal.y * halfVec.y + normal.z * halfVec.z);
        const specular = Math.pow(specDot, 22);

        const isHighlighted = Boolean(spec.group && spec.group === currentGroup);
        const hasBadge = Boolean(spec.badge);

        // Sombreado metálico anodizado oscuro (obsidiana + reflejo azul acero)
        let r = 11 + diff * 26 + specular * 58 + rim * 6;
        let g = 15 + diff * 31 + specular * 66 + rim * 18;
        let b = 24 + diff * 44 + specular * 84 + rim * 44;

        if (isHighlighted) {
          r += 10 + diff * 18;
          g += 34 + diff * 46;
          b += 82 + diff * 95;
        } else if (hasBadge) {
          r += 4;
          g += 12;
          b += 28;
        }

        drawRoundedQuad(ctx, pts, 0.09);
        ctx.fillStyle = `rgb(${Math.min(255, Math.round(r))},${Math.min(255, Math.round(g))},${Math.min(255, Math.round(b))})`;
        ctx.fill();

        // Borde biselado especular fino (firma visual tipo Resend)
        const edgeAlpha = isHighlighted ? 0.55 + specular * 0.35 : 0.12 + specular * 0.36 + rim * 0.16;
        ctx.strokeStyle = isHighlighted
          ? `rgba(96, 165, 250, ${edgeAlpha.toFixed(2)})`
          : `rgba(186, 214, 255, ${edgeAlpha.toFixed(2)})`;
        ctx.lineWidth = isHighlighted ? 1.25 : 0.9;
        ctx.stroke();

        // Texturas procedurales sobre las caras (rejilla perforada, cepillado o líneas de circuito)
        if (spec.surface === 'perf' && !hasBadge && normal.z > 0.25) {
          ctx.fillStyle = `rgba(3, 6, 12, ${(0.55 * normal.z).toFixed(2)})`;
          for (let iu = 1; iu <= 4; iu++) {
            for (let iv = 1; iv <= 4; iv++) {
              const p = bilinearPoint(pts, iu / 5, iv / 5);
              ctx.beginPath();
              ctx.arc(p.x, p.y, 1.15, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (spec.surface === 'brushed' && !hasBadge && normal.z > 0.3) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.045 + specular * 0.08).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          for (let il = 1; il <= 4; il++) {
            const pA = bilinearPoint(pts, 0.12, il / 5);
            const pB = bilinearPoint(pts, 0.88, il / 5);
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          }
        } else if (spec.surface === 'circuit' && !hasBadge && normal.z > 0.35) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.1 + rim * 0.18).toFixed(2)})`;
          ctx.lineWidth = 0.8;
          const p1 = bilinearPoint(pts, 0.22, 0.25);
          const p2 = bilinearPoint(pts, 0.55, 0.25);
          const p3 = bilinearPoint(pts, 0.75, 0.72);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.stroke();
        }

        // Grabado sutil de módulo 360PARTES proyectado en el centro de la cara
        if (hasBadge && normal.z > 0.38) {
          const center = bilinearPoint(pts, 0.5, 0.5);
          const edgeX = pts[1].x - pts[0].x;
          const edgeY = pts[1].y - pts[0].y;
          const faceW = Math.hypot(edgeX, edgeY);
          if (faceW > 28) {
            const angle = Math.atan2(edgeY, edgeX);
            ctx.save();
            ctx.translate(center.x, center.y);
            ctx.rotate(angle);
            ctx.font = `700 ${Math.max(9, Math.min(13, Math.round(faceW * 0.22)))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = isHighlighted
              ? `rgba(224, 242, 254, ${Math.min(0.98, 0.65 + normal.z * 0.35).toFixed(2)})`
              : `rgba(147, 197, 253, ${(0.35 + normal.z * 0.35).toFixed(2)})`;
            ctx.fillText(spec.badge!, 0, 0);
            ctx.restore();
          }
        }
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      io.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };

    yawRef.current += dx * 0.0095;
    pitchRef.current = Math.max(-1.25, Math.min(1.25, pitchRef.current + dy * 0.0095));
    yawVelRef.current = dx * 0.14;
    pitchVelRef.current = dy * 0.14;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`w-full h-[340px] sm:h-[430px] lg:h-[470px] touch-none select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Cubo modular interactivo 3D de 360PARTES"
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

  const activePill = MODULE_PILLS.find((p) => p.id === activeGroup) || MODULE_PILLS[0];

  const handleSelectModule = (pill: (typeof MODULE_PILLS)[number]) => {
    setActiveGroup(pill.id);
    setTriggerSignal({
      id: Date.now(),
      axis: pill.axis,
      layer: pill.layer,
    });
  };

  return (
    <section className="relative py-20 lg:py-28 bg-[#080B12] overflow-hidden border-y border-white/[0.06]">
      {/* Rayo diagonal atmosférico sutil estilo Resend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] w-[520px] h-[520px] rounded-full bg-gradient-to-bl from-[#2563EB]/20 via-[#38BDF8]/10 to-transparent blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-10%] w-[640px] h-[180px] -rotate-6 bg-gradient-to-r from-transparent via-blue-400/[0.07] to-transparent blur-[40px]"
      />

      <div className="relative z-10 max-w-[1262px] mx-auto px-4 md:px-5 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Izquierda: Editorial oscuro + selector interactivo de capas */}
          <BlurReveal className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.10] text-[11px] font-mono uppercase tracking-[0.16em] text-[#93C5FD]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
              Arquitectura Modular 360°
            </div>

            <h2 className="font-landing text-[38px] sm:text-[48px] lg:text-[54px] font-medium tracking-[-0.03em] leading-[1.06] text-white">
              Un sistema que se ensambla al tamaño de tu negocio
            </h2>

            <p className="text-[16px] text-[#9BA5B8] leading-[1.6] max-w-[500px]">
              Activa las piezas que necesitas hoy —POS, inventario, DIAN, pagos Wompi, analítica BI
              o portal B2B— y suma nuevas sucursales sin migrar datos ni cambiar de plataforma.
            </p>

            {/* Píldoras interactivas que giran el cubo 3D en tiempo real */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 max-w-[510px]">
              {MODULE_PILLS.map((pill) => {
                const isActive = pill.id === activeGroup;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    data-no-auto-icon="true"
                    onClick={() => handleSelectModule(pill)}
                    className={`text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white/[0.09] border-blue-400/45 shadow-[0_12px_30px_-14px_rgba(37,99,235,0.55)]'
                        : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isActive ? pill.accent : 'rgba(255,255,255,0.28)',
                        }}
                      />
                      <span className="text-[13.5px] font-semibold text-white">{pill.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[13.5px] text-blue-200/80 min-h-[22px] max-w-[500px]">
              {activePill.tagline}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <RollingPillButton to="/registro" label="Armar mi plataforma" size="lg" />
              <span className="text-[12px] font-mono text-white/40">
                Arrastra el cubo 3D para explorarlo
              </span>
            </div>
          </BlurReveal>

          {/* Derecha: Cubo Rubik Modular 360PARTES en movimiento 3D */}
          <BlurReveal delay={120} className="lg:col-span-6 relative">
            <ModularCubeCanvas activeGroup={activeGroup} triggerSignal={triggerSignal} />
          </BlurReveal>
        </div>
      </div>
    </section>
  );
}

export default ModularCubeShowcase;
