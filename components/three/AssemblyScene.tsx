'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { boltCircle, boltGeometry, mat, mix, Solid, span, turned, type Vec3 } from './kit';
import { Bearing, HOUSING_BOLTS, HousingBody, HousingFlange, PinionShaft, Pulley, RingFlange, SlotDisc } from './parts';
import { frame, Stage, type SceneProps } from './Stage';

// Scroll timeline: parts fly in and bolt together, then the finished unit becomes the hub of a wind turbine.
// ponytail: the photos do not show how the real parts mate, so this fit is illustrative.
const PULL: [number, number] = [0.56, 0.81];

interface Piece {
  y: number;
  from: Vec3;
  turn: Vec3;
  start: number;
  node: ReactNode;
}

const PIECES: Piece[] = [
  { y: 0, from: [-4.4, -1.4, 0.5], turn: [1.2, 0.4, 0.8], start: 0.05, node: <RingFlange /> },
  { y: 0.16, from: [4.6, 0.7, 0], turn: [-1, 0.9, -0.7], start: 0.09, node: <HousingFlange /> },
  { y: 0.4, from: [-3.9, 2.1, 0], turn: [0.8, -1.4, 1.1], start: 0.14, node: <HousingBody /> },
  { y: 0.6, from: [2.9, 2.9, -1], turn: [1.9, 0.6, 0.2], start: 0.19, node: <Bearing /> },
  { y: 0.05, from: [-0.3, 2.9, -0.6], turn: [0.3, 5, 1.35], start: 0.24, node: <PinionShaft /> },
  { y: 1.02, from: [0.2, -1.9, 1], turn: [-0.7, 0.2, -0.5], start: 0.3, node: <SlotDisc /> },
  { y: 1.2, from: [3.9, -1.9, 0.5], turn: [0.7, 2, 0.9], start: 0.35, node: <Pulley /> },
];
/** Height above its seat where a piece lines up with the axis before sliding down over the shaft. */
const LINE_UP = 2.7;

const BOLTS = [
  ...HOUSING_BOLTS.map(([x, z]) => ({ x, z, y: 0.4, size: 0.078, length: 0.34 })),
  ...boltCircle(8, 0.88, 0).map(([x, z]) => ({ x, z, y: 1.12, size: 0.042, length: 0.24 })),
];

export function Unit({ progress }: { progress: React.RefObject<number> }) {
  const pieces = useRef<Array<THREE.Group | null>>([]);
  const bolts = useRef<Array<THREE.Mesh | null>>([]);
  const shapes = useMemo(() => BOLTS.map((b) => boltGeometry(b.size, b.length)), []);
  useFrame(() => {
    const p = progress.current;
    pieces.current.forEach((group, i) => {
      if (!group) return;
      const { y, from, turn, start } = PIECES[i];
      const away = 1 - span(p, start, start + 0.09);
      const drop = 1 - span(p, start + 0.075, start + 0.14);
      group.position.set(from[0] * away, y + mix(LINE_UP * drop, from[1], away), from[2] * away);
      group.rotation.set(turn[0] * away, turn[1] * away, turn[2] * away);
    });
    bolts.current.forEach((bolt, i) => {
      if (!bolt) return;
      const { x, y, z } = BOLTS[i];
      const start = 0.46 + (i / BOLTS.length) * 0.05;
      const away = 1 - span(p, start, start + 0.06);
      bolt.position.set(x, y + away * 2.6, z);
      bolt.rotation.y = away * 14;
      bolt.scale.setScalar(Math.max(0.001, span(p, start - 0.02, start + 0.01)));
    });
  });
  return (
    <group>
      {PIECES.map((piece, i) => (
        <group key={piece.start} ref={(node) => { pieces.current[i] = node; }}>{piece.node}</group>
      ))}
      {shapes.map((shape, i) => (
        <mesh key={i} ref={(node) => { bolts.current[i] = node; }} geometry={shape} material={mat.bolt} castShadow />
      ))}
    </group>
  );
}

/** Lofted aerofoil blade along +y, root at 0. */
function bladeGeometry(length: number): THREE.BufferGeometry {
  const rings = 40;
  const sides = 24;
  const position: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings;
    const wide = Math.max(0.02, Math.min(1, t / 0.16) * 0.95 * (1 - t) ** 0.75 + 0.62 * (1 - Math.min(1, t / 0.16)) + 0.12 * (1 - t));
    const thick = 0.62 * (1 - Math.min(1, t / 0.2)) + 0.17 * (1 - t) + 0.02;
    const twist = 0.5 * (1 - t) ** 2;
    for (let j = 0; j < sides; j += 1) {
      const a = (j / sides) * Math.PI * 2;
      const x = Math.cos(a) * wide + wide * 0.45 * Math.min(1, t / 0.16);
      const z = Math.sin(a) * thick * (0.75 + 0.25 * Math.cos(a + Math.PI));
      position.push(x * Math.cos(twist) - z * Math.sin(twist), t * length, x * Math.sin(twist) + z * Math.cos(twist));
      if (i < rings) {
        const n = i * sides + j;
        const m = i * sides + ((j + 1) % sides);
        index.push(n, n + sides, m, m, n + sides, m + sides);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const shell = new THREE.MeshStandardMaterial({ color: '#f6faf7', roughness: 0.45, side: THREE.DoubleSide });
const BLADE = 27;
const TOWER = 64;

/** Turbine around the unit; the rotor turns about +z. `build` 0..1 slides every section into place. */
export function Turbine({ build, spin }: { build: () => number; spin: () => number }) {
  const rotor = useRef<THREE.Group>(null);
  const blades = useRef<Array<THREE.Group | null>>([]);
  const nose = useRef<THREE.Group>(null);
  const nacelle = useRef<THREE.Group>(null);
  const tower = useRef<THREE.Group>(null);
  const blade = useMemo(() => bladeGeometry(BLADE), []);
  useFrame(() => {
    const b = build();
    if (rotor.current) rotor.current.rotation.z = spin();
    blades.current.forEach((group, i) => group && group.position.setY(1.3 + (1 - span(b, 0.25 + i * 0.09, 0.62 + i * 0.09)) * 46));
    nose.current?.position.setZ(0.9 + (1 - span(b, 0.62, 0.9)) * 46);
    nacelle.current?.position.setZ(-(1 - span(b, 0.1, 0.5)) * 46);
    tower.current?.position.setY(-(1 - span(b, 0, 0.45)) * 60);
  });
  return (
    <group>
      <group ref={rotor}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-z={(i * Math.PI * 2) / 3}>
            <group ref={(node) => { blades.current[i] = node; }}>
              <mesh geometry={blade} material={shell} castShadow />
            </group>
          </group>
        ))}
        <group ref={nose} rotation-x={Math.PI / 2}>
          <Solid material={shell} make={() => turned([[2, -1.8], [2, 0.4], [1.7, 1.5], [1, 2.4], [0.4, 2.75], [0, 2.8]], { closed: false, chamfer: 0.25 })} />
        </group>
      </group>
      <group ref={nacelle}>
        <group rotation-x={Math.PI / 2} position-z={-1.2}>
          <Solid material={shell} scale={[1.02, 1, 0.98]} make={() => turned([[0, -9.5], [1.5, -9.4], [1.95, -8], [2.05, -3], [1.95, 0], [0, 0]], { closed: false, chamfer: 0.3 })} />
        </group>
        <mesh position={[0, 0, -7.4]} rotation-x={Math.PI / 2} material={mat.green}><cylinderGeometry args={[2.09, 2.1, 0.8, 64, 1, true]} /></mesh>
      </group>
      <group ref={tower}>
        <mesh position={[0, -TOWER / 2 - 1.2, -5]} material={shell} castShadow><cylinderGeometry args={[1.05, 1.9, TOWER, 48]} /></mesh>
      </group>
    </group>
  );
}

const NIGHT = new THREE.Color('#0c271c');
const DUSK = new THREE.Color('#4f9d78');
const DAY = new THREE.Color('#cfeadb');

function World({ progress, still }: { progress: React.RefObject<number>; still: boolean }) {
  const scene = useThree((state) => state.scene);
  const unit = useRef<THREE.Group>(null);
  const far = useRef<THREE.Group>(null);
  const angle = useRef(0);
  const sky = useMemo(() => new THREE.Color(), []);
  const build = (): number => span(progress.current, PULL[0], PULL[1] + 0.03);

  useFrame((state, delta) => {
    const p = progress.current;
    const pull = span(p, PULL[0], PULL[1]);
    const tall = state.size.width / state.size.height < 0.9;
    scene.background = sky.copy(NIGHT).lerp(DUSK, span(p, PULL[0], 0.7)).lerp(DAY, span(p, 0.68, PULL[1]));
    if (!still) angle.current -= Math.min(delta, 0.05) * 0.55 * span(p, 0.78, 0.9);

    // Distance grows exponentially so the pull-back feels even from hand size to landscape size.
    const near = mix(tall ? 30 : 14, tall ? 17 : 10.5, span(p, 0.05, 0.5));
    const distance = near * ((tall ? 150 : 112) / near) ** pull;
    const orbit = mix(0.75 + p * 0.5, 0.42, pull);
    const lift = mix(0.42, -0.06, pull);
    const middle = mix(0.7, -9, pull);
    frame(
      state,
      [Math.sin(orbit) * Math.cos(lift) * distance, middle + Math.sin(lift) * distance, Math.cos(orbit) * Math.cos(lift) * distance],
      [0, middle, 0.4],
      (tall ? 0.14 : 0.2) * pull,
      tall ? -0.14 * pull : 0,
    );
    if (unit.current) {
      // Assembly happens standing up; the unit then tips onto the rotor axis.
      unit.current.rotation.x = mix(0.12, Math.PI / 2, span(p, 0.55, 0.66));
      unit.current.rotation.y = (1 - pull) * p * 1.6;
      unit.current.position.z = mix(0, -0.6, pull);
    }
    if (far.current) far.current.visible = pull > 0.02;
  });

  return (
    <group>
      <group ref={unit}><Unit progress={progress} /></group>
      <group ref={far}>
        <Turbine build={build} spin={() => angle.current} />
        <group position={[-58, -14, -110]} scale={0.72}><Turbine build={build} spin={() => angle.current * 1.1 + 1} /></group>
        <group position={[64, -20, -150]} scale={0.62}><Turbine build={build} spin={() => angle.current * 0.9 + 2} /></group>
        {([[-60, -118, -60, '#3f8f69'], [70, -132, -95, '#5aa883'], [5, -133, 0, '#2f7855']] as const).map(([x, y, z, color]) => (
          <mesh key={color} position={[x, y, z]} scale={[1.9, 1, 1]}>
            <sphereGeometry args={[88, 64, 40]} />
            <meshStandardMaterial color={color} roughness={1} envMapIntensity={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function AssemblyScene({ section, still, onStep }: SceneProps) {
  const progress = useRef(0);
  return (
    <Stage section={section} still={still} progress={progress} steps={10} onStep={onStep} label="Machined parts assembling into one unit inside a wind turbine" fallback="/images/f_646d737.jpg">
      <directionalLight position={[-6, 9, 8]} intensity={2.3} color="#fff6ee" />
      <World progress={progress} still={still} />
    </Stage>
  );
}
