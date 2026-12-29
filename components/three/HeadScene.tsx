'use client';

import { useRef } from 'react';
import { useFrame, type RootState } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { clients } from '@/data/home';
import { Unit } from './AssemblyScene';
import Engineer from './Engineer';
import { gearShape, mat, mix, plate, Solid, span, turned, type Vec3 } from './kit';
import { Box, Lathe } from './machines';
import { Merged } from './Merged';
import { SHOW } from './parts';
import { Stage, type SceneProps } from './Stage';

export type HeadModel = 'gears' | 'products' | 'logos' | 'engineer' | 'unit';

const aim = new THREE.Vector3();

/** Places the camera so a ball of the given radius just fits the canvas, whatever its shape. */
function fit({ camera, size, pointer, scene }: RootState, from: Vec3, target: Vec3, radius: number, still: boolean): void {
  // Steel needs brighter reflections to stand out from the dark page colour.
  scene.environmentIntensity = 1.7;
  const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(16)) * Math.min(1, size.width / size.height));
  camera.position.set(from[0] + (still ? 0 : pointer.x * 0.12), from[1] - (still ? 0 : pointer.y * 0.08), from[2]).normalize().multiplyScalar(radius / Math.sin(half));
  camera.position.add(aim.set(...target));
  camera.lookAt(aim);
}

interface ModelProps {
  still: boolean;
}

function Gears({ still }: ModelProps) {
  const Show = SHOW[2];
  useFrame((state) => fit(state, [0, 0.05, 1], [0.1, 0.1, 0], 2.05, still));
  return <Show at={() => 0.5} still={still} />;
}

/** All six products circling on one slow ring, each still playing its own motion. */
function Products({ still }: ModelProps) {
  const ring = useRef<THREE.Group>(null);
  const time = useRef(0);
  useFrame((state, delta) => {
    if (!still) time.current += Math.min(delta, 0.05);
    if (ring.current) {
      ring.current.rotation.y = time.current * 0.16;
      ring.current.children.forEach((child) => child.children[0].rotation.set(0, -time.current * 0.16, 0));
    }
    fit(state, [0, 0.42, 1], [0, 0, 0], 4.1, still);
  });
  return (
    <group ref={ring}>
      {SHOW.map((Part, i) => {
        const a = (i / SHOW.length) * Math.PI * 2;
        return (
          <group key={i} position={[Math.sin(a) * 2.55, 0, Math.cos(a) * 2.55]}>
            <group scale={0.68}><Part at={() => (still ? 0.4 : 0.5 - 0.5 * Math.cos(time.current * 0.45 + i))} still={still} /></group>
          </group>
        );
      })}
    </group>
  );
}

/** Client logos on steel plates, carried round by a large gear. */
function Logos({ still }: ModelProps) {
  const ring = useRef<THREE.Group>(null);
  const textures = useTexture(clients.map((client) => client.src));
  useFrame((state, delta) => {
    if (!still && ring.current) ring.current.rotation.y += Math.min(delta, 0.05) * 0.2;
    fit(state, [0, 0.3, 1], [0, 0.35, 0], 3.35, still);
  });
  return (
    <group ref={ring}>
      <Solid position={[0, -0.75, 0]} make={() => plate(gearShape(64, 3.05, 3.22), 0.22, [[0, 0, 1.9]])} />
      <Solid position={[0, -0.53, 0]} material={mat.bright} make={() => turned([[2.35, 0], [2.95, 0], [2.95, 0.06], [2.35, 0.06]])} />
      {clients.map((client, i) => {
        const a = (i / clients.length) * Math.PI * 2;
        // Equal optical area, capped to the plate, as in the flat logo grid.
        const k = Math.min(Math.sqrt(0.36 / (client.width * client.height)), 1.02 / client.width, 0.66 / client.height);
        return (
          <group key={client.name} rotation-y={a}>
            <group position={[0, 0.25, 2.62]} rotation-x={-0.06}>
              <Box size={[1.26, 0.92, 0.09]} at={[0, 0.12, 0]} material={mat.steel} r={0.03} />
              <mesh position={[0, 0.12, 0.0465]}><planeGeometry args={[1.14, 0.8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
              <mesh position={[0, 0.12, 0.049]}><planeGeometry args={[client.width * k, client.height * k]} /><meshBasicMaterial map={textures[i]} toneMapped={false} /></mesh>
              {[-0.42, 0.42].map((x) => <Box key={x} size={[0.08, 0.5, 0.07]} at={[x, -0.55, 0]} material={mat.dark} r={0.01} />)}
            </group>
          </group>
        );
      })}
    </group>
  );
}

function EngineerAtLathe({ still }: ModelProps) {
  useFrame((state) => fit(state, [-0.18, 0.2, 1], [0, 0.93, 0], 1.62, still));
  return (
    <Merged>
      <Solid position={[0, -0.12, 0]} material={mat.deep} make={() => turned([[0, 0], [1.95, 0], [1.95, 0.12], [0, 0.12]], { closed: false, chamfer: 0.03 })} />
      <mesh position-y={-0.05} rotation-x={Math.PI / 2} material={mat.orange}><torusGeometry args={[1.955, 0.014, 10, 128]} /></mesh>
      <group position={[0.12, 0, -0.55]}><Lathe still={still} /></group>
      <Engineer still={still} position={[-0.62, 0, 0.72]} rotation={[0, 0.3, 0]} />
    </Merged>
  );
}

/** The finished unit from the Home page, coming together and apart by itself. */
function Assembly({ still }: ModelProps) {
  const progress = useRef(0.56);
  const turn = useRef<THREE.Group>(null);
  const time = useRef(6);
  useFrame((state, delta) => {
    if (!still) time.current += Math.min(delta, 0.05);
    // 18 s loop: build, hold, open again.
    const t = (time.current % 18) / 18;
    const built = span(t, 0.02, 0.5) * (1 - span(t, 0.82, 0.99));
    progress.current = still ? 0.56 : mix(0.04, 0.56, built);
    if (turn.current) turn.current.rotation.y = time.current * 0.25;
    fit(state, [0, 0.4, 1], [0, 0.75, 0], mix(3.6, 2.5, built), still);
  });
  return <group ref={turn}><Unit progress={progress} /></group>;
}

const MODELS = { gears: Gears, products: Products, logos: Logos, engineer: EngineerAtLathe, unit: Assembly } as const;
const LABELS: Record<HeadModel, string> = {
  gears: 'Two meshing gears in 3D',
  products: 'Six machined products circling in 3D',
  logos: 'Client logos on a turning steel gear',
  engineer: '3D model of an engineer beside a lathe',
  unit: 'Machined parts assembling into one unit in 3D',
};

/** Model beside a page title. Transparent, so it sits directly on the section colour. */
export default function HeadScene({ section, still, model }: SceneProps & { model: HeadModel }) {
  const progress = useRef(0);
  const Model = MODELS[model];
  return (
    <Stage section={section} still={still} progress={progress} label={LABELS[model]} fallback="/images/f_646d737.jpg">
      <directionalLight position={[-4, 6, 5]} intensity={1.7} color="#fff4ec" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <Model still={still} />
    </Stage>
  );
}
