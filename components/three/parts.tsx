'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { arcSlot, boltCircle, boltGeometry, chamferedSquare, clamp01, disc, gearShape, mat, mix, plate, Solid, span, threaded, turned, type Hole } from './kit';

// Machined parts modelled after the photos in site-content/images (g38, g58, g61, g20, g36, g12, g03).

export interface PartProps {
  /** 0..1 animation position of this part, read every frame. */
  at: () => number;
  still: boolean;
}

/* ---------- Pieces shared with the assembly scene ---------- */

export function RingFlange() {
  return <Solid make={() => plate(disc(1.6), 0.16, [[0, 0, 0.7], ...boltCircle(16, 1.42, 0.055), ...boltCircle(12, 0.86, 0.045, 0.13)])} />;
}

export const HOUSING_BOLTS: Hole[] = [0.52, Math.PI / 2 - 0.52].flatMap((a) => [0, 1].map((k): Hole => [Math.cos(a + k * Math.PI) * 1.24, Math.sin(a + k * Math.PI) * 1.24, 0.085]))
  .concat([-0.52, -Math.PI / 2 + 0.52].flatMap((a) => [0, 1].map((k): Hole => [Math.cos(a + k * Math.PI) * 1.24, Math.sin(a + k * Math.PI) * 1.24, 0.085])));

export function HousingFlange() {
  return <Solid make={() => plate(chamferedSquare(1.22, 0.5), 0.24, [[0, 0, 0.74], ...HOUSING_BOLTS])} />;
}

export function HousingBody() {
  return (
    <group>
      <Solid make={() => turned([[0.74, 0], [0.98, 0], [0.98, 0.62], [0.84, 0.62], [0.84, 0.5], [0.74, 0.5]])} />
      {/* Milled keyway pads around the body */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation-y={(i * Math.PI * 2) / 3 + 0.4} material={mat.dark}>
          <boxGeometry args={[0.34, 0.24, 1.965]} />
        </mesh>
      ))}
    </group>
  );
}

export function Bearing() {
  return (
    <group>
      <Solid material={mat.bright} make={() => turned([[0.62, 0], [0.73, 0], [0.73, 0.24], [0.62, 0.24]])} />
      <Solid material={mat.bright} make={() => turned([[0.36, 0], [0.47, 0], [0.47, 0.24], [0.36, 0.24]])} />
      <Solid material={mat.zinc} make={() => turned([[0.52, 0.09], [0.57, 0.09], [0.57, 0.15], [0.52, 0.15]], { chamfer: 0.005 })} />
      {boltCircle(13, 0.545, 0).map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, 0.12, z]} material={mat.bright} castShadow>
          <sphereGeometry args={[0.095, 24, 16]} />
        </mesh>
      ))}
    </group>
  );
}

export function SlotDisc() {
  return (
    <group>
      <Solid
        material={mat.bright}
        make={() => plate(disc(0.98), 0.1, [[0, 0, 0.38], ...boltCircle(8, 0.88, 0.045)], [0, 1, 2, 3].map((i) => arcSlot(0.66, 0.1, i * (Math.PI / 2) + 0.35, i * (Math.PI / 2) + 1.2)))}
      />
      <Solid make={() => turned([[0.38, 0.1], [0.48, 0.1], [0.48, 0.18], [0.38, 0.18]])} />
    </group>
  );
}

const PULLEY: Array<[number, number]> = [
  [0.16, 0], [0.86, 0], [0.86, 0.1], [0.7, 0.16], [0.7, 0.24], [0.86, 0.3], [0.86, 0.36], [0.7, 0.42], [0.7, 0.5], [0.86, 0.56], [0.86, 0.66], [0.6, 0.66], [0.6, 0.58], [0.34, 0.58], [0.34, 0.78], [0.16, 0.78],
];

export function Pulley() {
  return <Solid make={() => turned(PULLEY)} />;
}

export function PinionShaft() {
  return (
    <group>
      <Solid make={() => turned([[0, -0.9], [0.24, -0.9], [0.24, -0.3], [0.34, -0.3], [0.34, 1.3], [0.24, 1.3], [0.24, 1.9], [0, 1.9]], { closed: false })} material={mat.bright} />
      <Solid make={() => plate(gearShape(12, 0.29, 0.4), 0.5)} position={[0, 1.95, 0]} />
      <Solid make={() => threaded(0.2, -1.25, -0.9)} />
    </group>
  );
}

/* ---------- Product show: one component per product ---------- */

/** Bearing housing that opens along its axis to show the inside. */
function HousingShow({ at }: PartProps) {
  const groups = useRef<Array<THREE.Group | null>>([]);
  const layers = [
    { y: -0.55, lift: -0.55, node: <HousingFlange /> },
    { y: -0.31, lift: 0, node: <HousingBody /> },
    { y: -0.08, lift: 0.75, node: <Bearing /> },
    { y: 0.31, lift: 1.25, node: <SlotDisc /> },
  ];
  useFrame(() => {
    const open = span(at(), 0, 0.5) * (1 - span(at(), 0.72, 1));
    groups.current.forEach((group, i) => group && group.position.setY(layers[i].y + layers[i].lift * open));
  });
  return (
    <group rotation={[0.75, 0, -0.35]} position-y={-0.35} scale={0.8}>
      {layers.map((layer, i) => (
        <group key={layer.lift} ref={(node) => { groups.current[i] = node; }}>{layer.node}</group>
      ))}
    </group>
  );
}

const DRILL_HOLES = 14;

/** Flange indexed under a drill: each hole is plugged until the drill reaches it. */
function FlangeShow({ at }: PartProps) {
  const table = useRef<THREE.Group>(null);
  const drill = useRef<THREE.Group>(null);
  const plugs = useRef<Array<THREE.Mesh | null>>([]);
  const holes = useMemo(() => boltCircle(DRILL_HOLES, 1.36, 0.1), []);
  useFrame((_, delta) => {
    const done = at() * (DRILL_HOLES + 0.4);
    const index = Math.min(DRILL_HOLES - 1, Math.floor(done));
    const local = clamp01(done - index);
    const step = (Math.PI * 2) / DRILL_HOLES;
    if (table.current) table.current.rotation.y = (index - 1 + span(local, 0, 0.35)) * step;
    if (drill.current) {
      drill.current.position.y = mix(0.75, 0.12, span(local, 0.35, 0.65) * (1 - span(local, 0.75, 1)));
      drill.current.rotation.y += delta * 22;
    }
    plugs.current.forEach((plug, i) => plug && (plug.visible = i > index || (i === index && local < 0.6)));
  });
  return (
    <group rotation={[0.72, 0, 0.12]} position-y={-0.15}>
      <group ref={table}>
        <Solid make={() => plate(disc(1.6), 0.2, [[0, 0, 0.62], ...boltCircle(DRILL_HOLES, 1.36, 0.1), ...boltCircle(8, 0.98, 0.05)])} />
        <Solid make={() => turned([[0.62, 0.2], [0.82, 0.2], [0.82, 0.36], [0.62, 0.36]])} material={mat.bright} />
        {holes.map(([x, z], i) => (
          <mesh key={i} ref={(node) => { plugs.current[i] = node; }} position={[x, 0.1, -z]} material={mat.steel}>
            <cylinderGeometry args={[0.112, 0.112, 0.196, 32]} />
          </mesh>
        ))}
      </group>
      <group ref={drill} position={[1.36, 0.75, 0]}>
        <Solid material={mat.bright} make={() => turned([[0, 0], [0.09, 0.07], [0.09, 0.75], [0, 0.75]], { closed: false, segments: 6 })} />
        <Solid material={mat.dark} make={() => turned([[0, 0.7], [0.17, 0.7], [0.22, 0.85], [0.22, 1.3], [0, 1.3]], { closed: false })} />
        <Solid material={mat.orange} make={() => turned([[0.2, 1.0], [0.235, 1.0], [0.235, 1.07], [0.2, 1.07]], { chamfer: 0.004 })} />
      </group>
    </group>
  );
}

/** Two meshing pinion shafts. */
function GearShow({ still }: PartProps) {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (still || !a.current || !b.current) return;
    a.current.rotation.y += delta * 0.7;
    b.current.rotation.y = -(a.current.rotation.y * 12) / 20;
  });
  return (
    <group rotation={[1.02, 0.12, 0.42]} position={[-0.05, 0.15, 0]} scale={0.95}>
      <group ref={a} position={[-0.92, -0.35, 0]}>
        <Solid make={() => plate(gearShape(12, 0.47, 0.67), 0.7)} />
        <Solid material={mat.bright} make={() => turned([[0, -1], [0.18, -1], [0.18, -0.55], [0.3, -0.55], [0.3, 1.0], [0.2, 1.0], [0.2, 1.75], [0, 1.75]], { closed: false })} />
        <Solid material={mat.zinc} make={() => turned([[0.3, 0.86], [0.42, 0.86], [0.42, 0.98], [0.3, 0.98]])} />
      </group>
      {/* 20 teeth on a 1.0 pitch radius against 12 on 0.58; the half-tooth offset makes them mesh */}
      <group position={[0.62, -0.35, 0]}>
        <group ref={b}>
          <group rotation-y={Math.PI + Math.PI / 20}>
            <Solid make={() => plate(gearShape(20, 0.86, 1.06), 0.7, [[0, 0, 0.26], ...boltCircle(5, 0.57, 0.13)])} />
          </group>
          <Solid material={mat.bright} make={() => turned([[0, -0.6], [0.26, -0.6], [0.26, 1.15], [0, 1.15]], { closed: false })} />
        </group>
      </group>
    </group>
  );
}

/**
 * Copy of a material that is drawn only below (side 1) or above (side -1) a moving height.
 * Three's own clipping planes would build a new shader the first time the part appears, mid-scroll.
 */
function cutAt(base: THREE.MeshStandardMaterial, height: { value: number }, side: 1 | -1): THREE.MeshStandardMaterial {
  const material = base.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.cutHeight = height;
    shader.uniforms.cutSide = { value: side };
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vCut;\nvoid main() {\n  vCut = position.y;');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform float cutHeight;\nuniform float cutSide;\nvarying float vCut;\nvoid main() {\n  if ((vCut - cutHeight) * cutSide > 0.0) discard;');
  };
  material.customProgramCacheKey = () => 'cut';
  return material;
}

/** A round bar being turned into a grooved pulley: finished on one side of the tool, raw on the other. */
function PulleyShow({ at, still }: PartProps) {
  const spin = useRef<THREE.Group>(null);
  const tool = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Mesh>(null);
  const cut = useMemo(() => {
    const height = { value: 0 };
    return { height, finished: cutAt(mat.bright, height, 1), raw: cutAt(mat.dark, height, -1) };
  }, []);
  useFrame((_, delta) => {
    if (!spin.current || !tool.current || !cap.current) return;
    if (!still) spin.current.rotation.y += delta * 7;
    const y = mix(-0.02, 0.86, span(at(), 0.05, 0.85));
    tool.current.position.y = y;
    cap.current.position.y = y;
    cap.current.visible = y < 0.8;
    cut.height.value = y;
  });
  return (
    <group rotation={[0.35, -0.55, Math.PI / 2 - 0.12]} position={[0.55, -0.1, 0]} scale={1.45}>
      <group ref={spin}>
        <Solid make={() => turned(PULLEY)} material={cut.finished} />
        <Solid make={() => turned([[0, 0], [0.92, 0], [0.92, 0.8], [0, 0.8]], { closed: false })} material={cut.raw} />
        <mesh ref={cap} rotation-x={Math.PI / 2} material={mat.steel}>
          <circleGeometry args={[0.9, 64]} />
        </mesh>
        <Solid material={mat.dark} make={() => turned([[0, 0.8], [0.62, 0.8], [0.62, 1.15], [0, 1.15]], { closed: false })} />
      </group>
      <group ref={tool}>
        <mesh position={[-1.02, 0, 0.12]} rotation-z={Math.PI / 4} material={mat.zinc}>
          <boxGeometry args={[0.16, 0.16, 0.06]} />
        </mesh>
        <mesh position={[-1.42, 0, 0.12]} material={mat.orange} castShadow>
          <boxGeometry args={[0.7, 0.15, 0.13]} />
        </mesh>
      </group>
    </group>
  );
}

/** Tie rod: eye end and fork end screw into the tube. */
function TieRodShow({ at }: PartProps) {
  const eye = useRef<THREE.Group>(null);
  const fork = useRef<THREE.Group>(null);
  useFrame(() => {
    const out = 1 - span(at(), 0, 0.8);
    [eye.current, fork.current].forEach((end, i) => {
      if (!end) return;
      end.position.y = (i ? -1 : 1) * (1 + out * 0.85);
      end.rotation.y = out * Math.PI * 7;
    });
  });
  const stub = <Solid make={() => threaded(0.15, -0.6, 0.12)} material={mat.zinc} />;
  return (
    <group rotation={[0.25, 0.5, 1.0]} scale={0.8}>
      <Solid make={() => turned([[0.155, -1], [0.27, -1], [0.27, -0.75], [0.21, -0.65], [0.21, 0.65], [0.27, 0.75], [0.27, 1], [0.155, 1]])} material={mat.bright} />
      <group ref={eye}>
        {stub}
        <mesh position-y={0.2} material={mat.bolt} castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.16, 6]} />
        </mesh>
        <group position={[0, 0.66, -0.13]} rotation-x={Math.PI / 2}>
          <Solid make={() => turned([[0.22, 0], [0.42, 0], [0.42, 0.26], [0.22, 0.26]], { chamfer: 0.03 })} />
          <Solid make={() => turned([[0.13, 0.02], [0.22, 0.02], [0.22, 0.24], [0.13, 0.24]])} material={mat.zinc} />
        </group>
      </group>
      <group ref={fork}>
        <group rotation-z={Math.PI}>
          {stub}
          <mesh position-y={0.2} material={mat.bolt} castShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.16, 6]} />
          </mesh>
          <mesh position-y={0.42} material={mat.steel} castShadow>
            <boxGeometry args={[0.5, 0.26, 0.6]} />
          </mesh>
          {[-0.22, 0.22].map((z) => (
            <group key={z} position={[0, 0.8, z - 0.075]} rotation-x={Math.PI / 2}>
              <Solid make={() => plate(forkArm(), 0.15, [[0, 0, 0.12]])} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

function forkArm(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.25, 0.42);
  shape.lineTo(-0.25, 0);
  shape.absarc(0, 0, 0.25, Math.PI, Math.PI * 2, false);
  shape.lineTo(0.25, 0.42);
  shape.closePath();
  return shape;
}

/** Cross-drilled valve block, lit by the travelling light in ProductsScene. */
function ValveShow() {
  const ports: Hole[] = [[-0.62, 0.62, 0.27], [0.62, 0.62, 0.27], [-0.62, -0.62, 0.27], [0.62, -0.62, 0.27], [0, 0, 0.25]];
  const bolt = useMemo(() => boltGeometry(0.07, 0.3), []);
  return (
    <group rotation={[0.72, 0.5, 0]}>
      <Solid position={[0, -0.5, 0]} make={() => plate(chamferedSquare(1.12, 0.16), 0.62)} />
      <Solid position={[0, 0.12, 0]} make={() => plate(chamferedSquare(1.12, 0.16), 0.3, [...ports, [0, 0.72, 0.09], [0, -0.72, 0.09], [0.72, 0, 0.09], [-0.72, 0, 0.09]])} material={mat.bright} />
      {ports.map(([x, z, r]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Solid make={() => turned([[r - 0.06, 0.13], [r + 0.07, 0.13], [r + 0.07, 0.5], [r - 0.06, 0.5]])} />
          <Solid make={() => turned([[0.02, 0.125], [r - 0.06, 0.125], [r - 0.06, 0.18], [0.09, 0.18]])} material={mat.dark} />
        </group>
      ))}
      {/* Side ports */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-y={(i * Math.PI) / 2}>
          <group rotation-x={Math.PI / 2} position={[0, -0.18, 1.11]}>
            <Solid make={() => turned([[0.17, 0], [0.3, 0], [0.3, 0.22], [0.17, 0.22]])} material={mat.zinc} />
          </group>
          {[-0.78, 0.78].map((x) => (
            <mesh key={x} geometry={bolt} material={mat.bolt} rotation-x={Math.PI / 2} position={[x, -0.18, 1.12]} castShadow />
          ))}
        </group>
      ))}
    </group>
  );
}

export const SHOW = [HousingShow, FlangeShow, GearShow, PulleyShow, TieRodShow, ValveShow] as const;
