'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boltCircle, disc, mat, plate, roundedBox, Solid, Sparks, turned, type Vec3 } from './kit';
import { MOVING } from './Merged';
import { HousingBody, HousingFlange } from './parts';

// Workshop machines in metres, standing on y = 0 and facing +z.

export interface MachineProps {
  still: boolean;
}

export function Box({ size, at, material = mat.white, r = 0.02, turn }: { size: Vec3; at: Vec3; material?: THREE.Material; r?: number; turn?: Vec3 }) {
  return <mesh geometry={roundedBox(size, r)} position={at} rotation={turn} material={material} castShadow receiveShadow />;
}

export function ControlPanel({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.46, 0.62, 0.09]} at={[0, 0, 0]} material={mat.deep} />
      <mesh position={[0, 0.12, 0.048]} material={mat.screen}><planeGeometry args={[0.36, 0.26]} /></mesh>
      {[0.2, 0.15, 0.1, 0.05].map((y, i) => (
        <mesh key={y} position={[-0.05 + i * 0.012, y, 0.05]} material={mat.deep}><planeGeometry args={[0.2 - i * 0.03, 0.014]} /></mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[-0.15 + (i % 6) * 0.06, -0.09 - Math.floor(i / 6) * 0.06, 0.05]} material={i === 5 ? mat.orange : mat.white}><boxGeometry args={[0.038, 0.034, 0.014]} /></mesh>
      ))}
      <mesh position={[0.13, -0.24, 0.06]} rotation-x={Math.PI / 2} material={mat.orange}><cylinderGeometry args={[0.032, 0.032, 0.05, 24]} /></mesh>
      <mesh position={[-0.1, -0.24, 0.055]} rotation-x={Math.PI / 2} material={mat.black}><cylinderGeometry args={[0.042, 0.042, 0.03, 32]} /></mesh>
    </group>
  );
}

const TEETH = 40;

/** Vertical machining centre cutting a ring gear one tooth at a time. */
export function Vmc({ still }: MachineProps) {
  const table = useRef<THREE.Group>(null);
  const spindle = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const teeth = useRef<THREE.InstancedMesh>(null);
  const cut = useRef(still ? TEETH : 14);
  const layout = useMemo(() => {
    const dummy = new THREE.Object3D();
    return Array.from({ length: TEETH }, (_, i) => {
      const a = (i / TEETH) * Math.PI * 2;
      dummy.position.set(Math.sin(a) * 0.35, 0.115, Math.cos(a) * 0.35);
      dummy.rotation.set(0, a + 0.42, 0);
      dummy.updateMatrix();
      return dummy.matrix.clone();
    });
  }, []);

  useFrame((_, delta) => {
    if (!table.current || !spindle.current || !head.current || !teeth.current) return;
    if (teeth.current.userData.ready !== true) {
      layout.forEach((m, i) => teeth.current?.setMatrixAt(i, m));
      teeth.current.instanceMatrix.needsUpdate = true;
      teeth.current.userData.ready = true;
    }
    if (!still) {
      cut.current = (cut.current + Math.min(delta, 0.05) * 1.6) % (TEETH + 5);
      spindle.current.rotation.y += delta * 30;
    }
    const done = Math.min(TEETH, cut.current);
    const index = Math.floor(done);
    const stroke = done - index;
    teeth.current.count = Math.max(1, index);
    table.current.rotation.y = -((index + Math.min(1, stroke * 4) - 1) / TEETH) * Math.PI * 2;
    // One radial pass of the cutter per tooth, then retract when the gear is finished.
    head.current.position.z = 0.27 + stroke * 0.14;
    head.current.position.y = done >= TEETH && !still ? 0.16 : 0;
  });

  const hose = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([[-0.2, 1.72, 0.12], [-0.27, 1.56, 0.2], [-0.2, 1.42, 0.17], [-0.07, 1.33, 0.06]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return new THREE.TubeGeometry(curve, 40, 0.017, 12);
  }, []);

  return (
    <group>
      {/* Enclosure */}
      <Box size={[2.3, 0.72, 1.7]} at={[0, 0.36, -0.1]} />
      <Box size={[2.32, 0.1, 1.72]} at={[0, 0.06, -0.1]} material={mat.deep} />
      <Box size={[2.3, 1.75, 0.12]} at={[0, 1.55, -0.89]} material={mat.deep} />
      <Box size={[0.12, 1.75, 1.6]} at={[-1.09, 1.55, -0.12]} />
      <Box size={[0.12, 1.75, 1.6]} at={[1.09, 1.55, -0.12]} />
      <Box size={[2.3, 0.14, 1.7]} at={[0, 2.46, -0.1]} />
      <Box size={[2.3, 0.2, 0.08]} at={[0, 2.34, 0.72]} material={mat.green} />
      <Box size={[2.32, 0.07, 0.05]} at={[0, 0.76, 0.75]} material={mat.orange} r={0.01} />
      <mesh position={[0, 2.36, 0.2]} rotation-x={Math.PI / 2}><planeGeometry args={[1.8, 0.12]} /><meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      <pointLight position={[0, 2.1, 0.45]} intensity={5} distance={3.5} color="#f2fff8" />
      <Box size={[0.42, 1.5, 0.035]} at={[-0.83, 1.55, 0.7]} material={mat.glass} r={0.01} />
      <Box size={[0.42, 1.5, 0.035]} at={[0.83, 1.55, 0.7]} material={mat.glass} r={0.01} />
      {[-0.61, 0.61].map((x) => <Box key={x} size={[0.045, 1.52, 0.06]} at={[x, 1.55, 0.7]} material={mat.steel} r={0.01} />)}
      {/* Column and moving head */}
      <Box size={[0.8, 1.65, 0.34]} at={[0, 1.5, -0.66]} material={mat.white} />
      {[-0.24, 0.24].map((x) => <Box key={x} size={[0.07, 1.5, 0.05]} at={[x, 1.5, -0.47]} material={mat.bright} r={0.008} />)}
      <group name={MOVING} ref={head}>
        <Box size={[0.52, 0.56, 0.72]} at={[0, 1.88, -0.16]} material={mat.green} r={0.04} />
        <Box size={[0.4, 0.08, 0.74]} at={[0, 1.6, -0.14]} material={mat.deep} />
        <Solid material={mat.bright} position={[0, 1.3, 0]} make={() => turned([[0, 0], [0.1, 0], [0.15, 0.07], [0.15, 0.26], [0.18, 0.28], [0.18, 0.34], [0, 0.34]], { closed: false })} />
        <mesh geometry={hose} material={mat.orange} castShadow />
        <group name={MOVING} ref={spindle} position-y={1.06}>
          <Solid material={mat.dark} make={() => turned([[0, 0.12], [0.045, 0.12], [0.065, 0.16], [0.065, 0.24], [0, 0.24]], { closed: false, chamfer: 0.006 })} />
          <Solid material={mat.zinc} make={() => turned([[0, 0], [0.022, 0], [0.022, 0.13], [0, 0.13]], { closed: false, chamfer: 0.004, segments: 5 })} />
        </group>
      </group>
      {/* Rotary table with the gear being cut */}
      <Box size={[1.5, 0.12, 0.95]} at={[0, 0.77, 0.12]} material={mat.dark} />
      <group name={MOVING} ref={table} position={[0, 0.83, 0]}>
        <Solid material={mat.steel} make={() => turned([[0, 0], [0.5, 0], [0.5, 0.07], [0, 0.07]], { closed: false })} />
        <group position-y={0.07}>
          <Solid material={mat.bright} make={() => turned([[0.1, 0], [0.44, 0], [0.44, 0.085], [0.25, 0.115], [0.25, 0.14], [0.1, 0.14]], { chamfer: 0.006 })} />
          <instancedMesh ref={teeth} args={[undefined, undefined, TEETH]} material={mat.bright} castShadow frustumCulled={false}>
            <boxGeometry args={[0.03, 0.05, 0.17]} />
          </instancedMesh>
          {boltCircle(6, 0.175, 0).map(([x, z]) => (
            <mesh key={`${x},${z}`} position={[x, 0.145, z]} material={mat.bolt}><cylinderGeometry args={[0.02, 0.02, 0.025, 6]} /></mesh>
          ))}
        </group>
      </group>
      <Sparks position={[0, 1.07, 0.36]} running={!still} />
      <ControlPanel position={[1.3, 1.45, 0.82]} rotation={[0, -0.35, 0]} />
      <Box size={[0.07, 0.07, 0.3]} at={[1.22, 1.72, 0.68]} material={mat.dark} />
      {/* Status lamp */}
      {[mat.green, mat.orange].map((m, i) => <mesh key={i} position={[0.95, 2.6 + i * 0.08, 0.5]} material={m}><cylinderGeometry args={[0.035, 0.035, 0.075, 24]} /></mesh>)}
    </group>
  );
}

/** Turning lathe: the tool travels along a spinning stepped shaft. */
export function Lathe({ still }: MachineProps) {
  const chuck = useRef<THREE.Group>(null);
  const carriage = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (still || !chuck.current || !carriage.current) return;
    chuck.current.rotation.x += delta * 9;
    carriage.current.position.x = 0.1 + Math.sin(clock.elapsedTime * 0.6) * 0.42;
  });
  return (
    <group>
      {[-1, 0.95].map((x) => <Box key={x} size={[0.62, 0.72, 0.62]} at={[x, 0.36, 0]} />)}
      <Box size={[2.7, 0.08, 0.72]} at={[0, 0.74, 0.02]} material={mat.deep} />
      <Box size={[2.6, 0.2, 0.4]} at={[0, 0.88, 0]} material={mat.green} />
      {[-0.13, 0.13].map((z) => <Box key={z} size={[2, 0.04, 0.06]} at={[0.3, 1, z]} material={mat.bright} r={0.008} />)}
      <Box size={[0.66, 0.68, 0.56]} at={[-1, 1.26, 0]} r={0.05} />
      <Box size={[0.5, 0.2, 0.02]} at={[-1, 1.42, 0.285]} material={mat.deep} r={0.008} />
      {[-1.14, -1, -0.86].map((x, i) => <mesh key={x} position={[x, 1.13, 0.3]} rotation-x={Math.PI / 2} material={i === 1 ? mat.orange : mat.black}><cylinderGeometry args={[0.045, 0.045, 0.05, 24]} /></mesh>)}
      <group name={MOVING} ref={chuck} position={[-0.64, 1.28, 0]}>
        <group rotation-z={-Math.PI / 2}>
          <Solid material={mat.steel} make={() => turned([[0, 0], [0.22, 0], [0.22, 0.13], [0, 0.13]], { closed: false })} />
          <Solid material={mat.bright} make={() => turned([[0, 0.13], [0.1, 0.13], [0.1, 0.55], [0.075, 0.55], [0.075, 0.95], [0.05, 0.95], [0.05, 1.25], [0, 1.25]], { closed: false })} />
        </group>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-x={(i * Math.PI * 2) / 3}><Box size={[0.12, 0.13, 0.07]} at={[0.18, 0.15, 0]} material={mat.dark} r={0.01} /></group>
        ))}
      </group>
      {/* Tailstock */}
      <Box size={[0.36, 0.3, 0.3]} at={[1.0, 1.18, 0]} r={0.04} />
      <group position={[0.6, 1.28, 0]} rotation-z={-Math.PI / 2}><Solid material={mat.bright} make={() => turned([[0, 0], [0.045, 0.1], [0.045, 0.3], [0, 0.3]], { closed: false, chamfer: 0.004 })} /></group>
      <mesh position={[1.24, 1.28, 0]} rotation-z={Math.PI / 2} material={mat.dark}><torusGeometry args={[0.1, 0.014, 12, 40]} /></mesh>
      {/* Carriage */}
      <group name={MOVING} ref={carriage} position-x={0.1}>
        <Box size={[0.42, 0.1, 0.56]} at={[0, 1.05, 0.06]} material={mat.dark} />
        <Box size={[0.42, 0.26, 0.06]} at={[0, 0.9, 0.34]} material={mat.white} />
        <mesh position={[-0.08, 0.9, 0.4]} rotation-x={0} material={mat.steel}><torusGeometry args={[0.08, 0.012, 12, 40]} /></mesh>
        <Box size={[0.17, 0.13, 0.17]} at={[0, 1.17, 0.26]} material={mat.orange} />
        <Box size={[0.035, 0.035, 0.18]} at={[0, 1.26, 0.18]} material={mat.zinc} r={0.004} />
        <Sparks position={[0, 1.27, 0.1]} aim={[0.4, 0.9, 1]} count={36} size={0.7} running={!still} />
      </group>
    </group>
  );
}

/** Surface grinder: magnetic table strokes under the wheel. */
export function Grinder({ still }: MachineProps) {
  const table = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (still || !table.current || !wheel.current) return;
    table.current.position.x = Math.sin(clock.elapsedTime * 1.3) * 0.34;
    wheel.current.rotation.y += delta * 24;
  });
  return (
    <group>
      <Box size={[1.7, 0.78, 0.9]} at={[0, 0.39, 0]} />
      <Box size={[1.72, 0.1, 0.92]} at={[0, 0.06, 0]} material={mat.deep} />
      <Box size={[1.72, 0.06, 0.92]} at={[0, 0.76, 0]} material={mat.orange} r={0.01} />
      <Box size={[0.62, 1.35, 0.42]} at={[0, 1.4, -0.42]} material={mat.green} r={0.05} />
      <Box size={[0.4, 0.36, 0.72]} at={[0, 1.6, -0.02]} r={0.05} />
      <group position={[0, 1.42, 0.3]} rotation-x={Math.PI / 2}>
        <group name={MOVING} ref={wheel}>
          <Solid material={mat.granite} make={() => turned([[0.07, 0], [0.24, 0], [0.24, 0.09], [0.07, 0.09]], { chamfer: 0.008 })} />
          <Solid material={mat.bright} make={() => plate(disc(0.09), 0.12, boltCircle(4, 0.055, 0.012))} />
        </group>
      </group>
      <mesh position={[0, 1.42, 0.3]} rotation-x={Math.PI / 2} material={mat.white} castShadow><cylinderGeometry args={[0.29, 0.29, 0.17, 48, 1, true, Math.PI * 0.42, Math.PI * 1.16]} /></mesh>
      <group name={MOVING} ref={table}>
        <Box size={[1.5, 0.12, 0.5]} at={[0, 0.88, 0.32]} material={mat.dark} />
        <Box size={[1.05, 0.09, 0.36]} at={[0, 0.99, 0.32]} material={mat.steel} />
        <Box size={[0.62, 0.1, 0.22]} at={[0, 1.085, 0.35]} material={mat.bright} r={0.006} />
      </group>
      <Sparks position={[-0.05, 1.15, 0.36]} aim={[-2.4, 0.35, 0.2]} count={110} size={0.95} running={!still} />
      <mesh position={[0.55, 0.52, 0.48]} material={mat.steel}><torusGeometry args={[0.12, 0.016, 12, 48]} /></mesh>
      <mesh position={[-0.55, 0.52, 0.48]} material={mat.steel}><torusGeometry args={[0.12, 0.016, 12, 48]} /></mesh>
      <ControlPanel position={[0.72, 1.45, 0.12]} rotation={[0, -0.25, 0]} />
      <Box size={[0.07, 0.4, 0.07]} at={[0.72, 0.98, 0.08]} material={mat.dark} />
    </group>
  );
}

/** Coordinate measuring machine: bridge and quill step the probe around a housing. */
export function Cmm({ still }: MachineProps) {
  const bridge = useRef<THREE.Group>(null);
  const carriage = useRef<THREE.Group>(null);
  const quill = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!bridge.current || !carriage.current || !quill.current) return;
    const t = still ? 0 : clock.elapsedTime * 0.45;
    const index = Math.floor(t);
    const local = t - index;
    const move = Math.min(1, local * 2);
    const ease = move * move * (3 - 2 * move);
    const a = (index + ease) * (Math.PI / 3);
    carriage.current.position.x = Math.cos(a) * 0.215;
    bridge.current.position.z = Math.sin(a) * 0.215;
    quill.current.position.y = 0.08 * (1 - Math.sin(Math.max(0, local - 0.5) * 2 * Math.PI));
  });
  return (
    <group>
      {[-0.62, 0.62].map((x) => <Box key={x} size={[0.3, 0.62, 1]} at={[x, 0.31, 0]} material={mat.deep} />)}
      <Box size={[1.75, 0.22, 1.35]} at={[0, 0.73, 0]} material={mat.granite} r={0.012} />
      <Box size={[0.1, 0.07, 1.35]} at={[-0.8, 0.87, 0]} material={mat.bright} r={0.006} />
      <group name={MOVING} ref={bridge}>
        <Box size={[0.17, 1, 0.34]} at={[-0.78, 1.38, 0]} r={0.03} />
        <Box size={[0.13, 1, 0.24]} at={[0.78, 1.36, 0]} r={0.03} />
        <Box size={[1.78, 0.22, 0.26]} at={[0, 1.95, 0]} r={0.03} />
        <Box size={[1.4, 0.03, 0.27]} at={[0, 1.86, 0]} material={mat.green} r={0.006} />
        <group name={MOVING} ref={carriage}>
          <Box size={[0.3, 0.42, 0.4]} at={[0, 1.98, 0.05]} material={mat.green} r={0.04} />
          <Box size={[0.17, 0.62, 0.17]} at={[0, 2.42, 0.02]} r={0.03} />
          <group name={MOVING} ref={quill}>
            <Box size={[0.09, 0.62, 0.09]} at={[0, 1.6, 0]} material={mat.bright} r={0.008} />
            <mesh position={[0, 1.27, 0]} material={mat.black}><sphereGeometry args={[0.05, 32, 20]} /></mesh>
            <mesh position={[0, 1.21, 0]} material={mat.dark}><cylinderGeometry args={[0.018, 0.014, 0.08, 20]} /></mesh>
            <mesh position={[0, 1.145, 0]} material={mat.bright}><cylinderGeometry args={[0.004, 0.004, 0.09, 12]} /></mesh>
            <mesh position={[0, 1.1, 0]}><sphereGeometry args={[0.012, 20, 16]} /><meshStandardMaterial color="#E36241" emissive="#E36241" emissiveIntensity={0.8} /></mesh>
          </group>
        </group>
      </group>
      <group position={[0, 0.84, 0]} scale={0.26}>
        <HousingFlange />
        <group position-y={0.24}><HousingBody /></group>
      </group>
    </group>
  );
}
