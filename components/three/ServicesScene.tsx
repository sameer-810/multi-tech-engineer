'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Turbine } from './AssemblyScene';
import { boltCircle, boltGeometry, clamp01, disc, mat, plate, Solid, span, turned, type Vec3 } from './kit';
import { Box, Vmc } from './machines';
import { Merged } from './Merged';
import { frame, Stage, type SceneProps } from './Stage';

interface ServiceProps {
  at: () => number;
  still: boolean;
}

interface Layer {
  /** Offset from the assembled position while exploded. */
  away: Vec3;
  /** When this layer moves home, as a share of the build. */
  start: number;
  node: ReactNode;
}

/** Slides each layer from its exploded offset into place. */
function Build({ layers, at }: { layers: Layer[]; at: () => number }) {
  const groups = useRef<Array<THREE.Group | null>>([]);
  useFrame(() => {
    groups.current.forEach((group, i) => {
      const { away, start } = layers[i];
      const out = 1 - span(at(), start, start + 0.3);
      group?.position.set(away[0] * out, away[1] * out, away[2] * out);
    });
  });
  return layers.map((layer, i) => <group key={layer.start} ref={(node) => { groups.current[i] = node; }}>{layer.node}</group>);
}

function Machining({ still }: ServiceProps) {
  return <group position={[-0.1, -1.45, 0]} rotation-y={-0.25} scale={1.12}><Merged><Vmc still={still} /></Merged></group>;
}

function Windmill({ at, still }: ServiceProps) {
  const angle = useRef(0);
  useFrame((_, delta) => {
    if (!still) angle.current -= Math.min(delta, 0.05) * 1.1;
  });
  return (
    <group position={[0, 0.75, 0]} rotation-y={0.45}>
      <group scale={0.04}><Turbine build={() => 0.45 + 0.55 * span(at(), 0, 0.5)} spin={() => angle.current} /></group>
      <mesh position={[0, -3.05, -0.2]} scale={[1, 0.42, 1]} receiveShadow><sphereGeometry args={[1.5, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#5aa883" roughness={1} /></mesh>
    </group>
  );
}

const TYRE: Array<[number, number]> = [[0.98, -0.42], [1.4, -0.46], [1.54, -0.38], [1.6, -0.26], [1.6, 0.26], [1.54, 0.38], [1.4, 0.46], [0.98, 0.42]];

/** Wheel end: hub, brake disc, calliper, rim, tyre and nuts slide together along the axle, then turn. */
function Wheel({ at, still }: ServiceProps) {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!still && spin.current) spin.current.rotation.y += Math.min(delta, 0.05) * 1.6 * span(at(), 0.8, 0.95);
  });
  const nut = useMemo(() => boltGeometry(0.05, 0.3), []);
  const layers = useMemo<Layer[]>(() => [
    {
      away: [0, -1.5, 0], start: 0,
      node: (
        <>
          <Solid material={mat.steel} make={() => turned([[0, -0.75], [0.2, -0.75], [0.2, -0.35], [0.46, -0.35], [0.46, -0.2], [0.26, -0.2], [0.26, 0.22], [0, 0.22]], { closed: false })} />
          {boltCircle(8, 0.36, 0).map(([x, z]) => <mesh key={`${x},${z}`} position={[x, -0.05, z]} material={mat.zinc}><cylinderGeometry args={[0.03, 0.03, 0.36, 16]} /></mesh>)}
        </>
      ),
    },
    {
      away: [0, -0.7, 0], start: 0.12,
      node: (
        <>
          <Solid position={[0, -0.36, 0]} material={mat.bright} make={() => plate(disc(0.84), 0.07, [[0, 0, 0.3], ...boltCircle(24, 0.75, 0.022), ...boltCircle(24, 0.63, 0.022, 0.13)])} />
          <Box size={[0.4, 0.26, 0.5]} at={[-0.68, -0.32, 0]} material={mat.orange} r={0.05} />
        </>
      ),
    },
    {
      away: [0, 0.5, 0], start: 0.26,
      node: (
        <>
          <Solid material={mat.bright} make={() => turned([[0.9, -0.44], [1.04, -0.44], [0.99, -0.36], [0.99, 0.36], [1.04, 0.44], [0.9, 0.44]])} />
          <Solid position={[0, -0.02, 0]} material={mat.steel} make={() => plate(disc(0.92), 0.12, [[0, 0, 0.27], ...boltCircle(8, 0.68, 0.14), ...boltCircle(8, 0.36, 0.035)])} />
        </>
      ),
    },
    {
      away: [0, 1.5, 0], start: 0.4,
      node: (
        <>
          <Solid material={mat.black} make={() => turned(TYRE, { chamfer: 0.05 })} />
          {[-0.17, 0, 0.17].map((y) => <mesh key={y} position-y={y} rotation-x={Math.PI / 2} material={mat.granite}><torusGeometry args={[1.6, 0.018, 8, 96]} /></mesh>)}
        </>
      ),
    },
    {
      away: [0, 2.6, 0], start: 0.54,
      node: boltCircle(8, 0.36, 0).map(([x, z]) => <mesh key={`${x},${z}`} geometry={nut} position={[x, 0.1, z]} material={mat.bolt} castShadow />),
    },
  ], [nut]);
  return (
    <group rotation={[0.95, 0.35, -0.75]} scale={0.88}>
      <group ref={spin}><Build layers={layers} at={at} /></group>
    </group>
  );
}

/** Drill jig: base, posts, workpiece, top plate and clamps come together around the part. */
function Jig({ at }: ServiceProps) {
  const bolt = useMemo(() => boltGeometry(0.07, 0.3), []);
  const layers = useMemo<Layer[]>(() => {
    const corners = [[-0.95, -0.6], [0.95, -0.6], [-0.95, 0.6], [0.95, 0.6]] as const;
    return [
      { away: [0, -0.8, 0], start: 0, node: <Box size={[2.6, 0.2, 1.9]} at={[0, -1, 0]} material={mat.steel} r={0.014} /> },
      {
        away: [0, 0, 1.5], start: 0.13,
        node: (
          <group position={[0, -0.9, 0]}>
            <Box size={[1.1, 0.22, 0.7]} at={[0, 0.11, 0]} material={mat.dark} r={0.012} />
            <group position={[0, 0.62, 0.42]} rotation-x={-Math.PI / 2}>
              <Solid material={mat.zinc} make={() => turned([[0.24, 0], [0.4, 0], [0.4, 0.84], [0.24, 0.84]])} />
            </group>
          </group>
        ),
      },
      { away: [-1.6, 0, 0], start: 0.26, node: [corners[0], corners[2]].map(([x, z]) => <Box key={z} size={[0.3, 1.5, 0.34]} at={[x, -0.15, z]} material={mat.bright} r={0.014} />) },
      { away: [1.6, 0, 0], start: 0.27, node: [corners[1], corners[3]].map(([x, z]) => <Box key={z} size={[0.3, 1.5, 0.34]} at={[x, -0.15, z]} material={mat.bright} r={0.014} />) },
      {
        away: [0, 1, 0], start: 0.42,
        node: (
          <group position={[0, 0.6, 0]}>
            <Box size={[2.4, 0.22, 1.7]} at={[0, 0.11, 0]} material={mat.steel} r={0.014} />
            {[-0.42, 0, 0.42].map((x) => <Solid key={x} position={[x, 0.2, x === 0 ? 0.32 : -0.1]} material={mat.bright} make={() => turned([[0.07, 0], [0.16, 0], [0.16, 0.1], [0.07, 0.1]])} />)}
          </group>
        ),
      },
      {
        away: [0, 1.9, 0], start: 0.56,
        node: (
          <>
            {corners.map(([x, z]) => <mesh key={`${x},${z}`} geometry={bolt} position={[x, 0.83, z]} material={mat.bolt} castShadow />)}
            <mesh position={[0, 0.95, -0.42]} material={mat.orange} castShadow><cylinderGeometry args={[0.15, 0.15, 0.2, 8]} /></mesh>
          </>
        ),
      },
    ];
  }, [bolt]);
  return <group rotation={[0.36, 0.5, 0]} scale={0.98}><Build layers={layers} at={at} /></group>;
}

/** Same order as `services.items` in data/pages.ts. */
const SHOW = [Machining, Windmill, Wheel, Jig] as const;

function Carousel({ progress, still }: { progress: React.RefObject<number>; still: boolean }) {
  const slots = useRef<Array<THREE.Group | null>>([]);
  const local = (i: number): number => progress.current * SHOW.length - i;
  useFrame((state) => {
    const tall = state.size.width / state.size.height < 0.9;
    frame(state, [0, 0.5, tall ? 14 : 8.4], [0, 0, 0], tall ? 0 : 0.2, tall ? -0.15 : 0);
    slots.current.forEach((slot, i) => {
      if (!slot) return;
      const q = local(i);
      const enter = i === 0 ? 1 : span(q, -0.12, 0.14);
      const leave = i === SHOW.length - 1 ? 0 : span(q, 0.88, 1.14);
      const shown = enter > 0 && leave < 1;
      // Parked far below instead of hidden: hiding the machine's lamp would rebuild every shader mid-scroll.
      slot.position.set((1 - enter) * 4.5 - leave * 4.5, shown ? (leave - (1 - enter)) * 0.8 : -60, 0);
      slot.scale.setScalar(Math.max(0.001, enter * (1 - leave)));
      slot.rotation.y = (q - 0.5) * 0.6 + (still ? 0 : state.pointer.x * 0.15);
    });
  });
  return SHOW.map((Service, i) => (
    <group key={i} ref={(node) => { slots.current[i] = node; }}>
      <Service at={() => clamp01((local(i) - 0.1) / 0.7)} still={still} />
    </group>
  ));
}

export default function ServicesScene({ section, still, onStep }: SceneProps) {
  const progress = useRef(0);
  return (
    <Stage section={section} still={still} progress={progress} steps={SHOW.length} onStep={onStep} label="Machining centre, wind turbine, wheel assembly and drill jig in 3D" fallback="/images/f_646d737.jpg">
      <color attach="background" args={['#0c271c']} />
      <directionalLight position={[-5, 6, 5]} intensity={1.7} color="#fff4ec" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3.5} shadow-camera-right={3.5} shadow-camera-top={3.5} shadow-camera-bottom={-3.5} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <Carousel progress={progress} still={still} />
      <mesh position={[0, 0, -4.5]}>
        <circleGeometry args={[4.6, 96]} />
        <meshBasicMaterial color="#15402e" toneMapped={false} />
      </mesh>
    </Stage>
  );
}
