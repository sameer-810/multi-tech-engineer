'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { boltCircle, disc, mat, plate, Solid, Sparks, turned, type Vec3 } from './kit';
import { Box, ControlPanel, type MachineProps } from './machines';
import { MOVING } from './Merged';
import { HousingBody, HousingFlange } from './parts';

// The rest of the Facilities line-up, shaped after the photos on the current site.
// Metres, standing on y = 0 and facing +z.

function Wheel({ at, r = 0.13, turn }: { at: Vec3; r?: number; turn?: Vec3 }) {
  return (
    <group position={at} rotation={turn}>
      <mesh material={mat.bright} castShadow><torusGeometry args={[r, r * 0.12, 12, 40]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} rotation-z={(i * Math.PI) / 3} material={mat.steel}><boxGeometry args={[r * 2, r * 0.13, r * 0.1]} /></mesh>)}
      <mesh rotation-x={Math.PI / 2} material={mat.dark}><cylinderGeometry args={[r * 0.24, r * 0.24, r * 0.5, 24]} /></mesh>
    </group>
  );
}

/** CNC turning centre: large jaw chuck, moving turret and a full control screen. */
export function CncLathe({ still }: MachineProps) {
  const chuck = useRef<THREE.Group>(null);
  const turret = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (still || !chuck.current || !turret.current) return;
    chuck.current.rotation.x += delta * 7;
    turret.current.position.x = -0.02 + Math.sin(clock.elapsedTime * 0.7) * 0.16;
  });
  return (
    <group>
      <Box size={[2.7, 0.8, 1.3]} at={[0, 0.4, 0]} />
      <Box size={[2.72, 0.1, 1.32]} at={[0, 0.06, 0]} material={mat.deep} />
      <Box size={[2.72, 0.06, 0.05]} at={[0, 0.8, 0.65]} material={mat.orange} r={0.01} />
      <Box size={[2.7, 1.15, 0.1]} at={[0, 1.38, -0.6]} material={mat.deep} />
      <Box size={[2.7, 0.14, 1.3]} at={[0, 1.98, 0]} material={mat.green} />
      <Box size={[0.62, 1.15, 1.3]} at={[-1.04, 1.38, 0]} />
      <Box size={[0.66, 1.15, 1.3]} at={[1.02, 1.38, 0]} />
      <Box size={[1.42, 0.05, 1.1]} at={[-0.02, 0.84, 0]} material={mat.dark} r={0.01} />
      <group name={MOVING} ref={chuck} position={[-0.72, 1.4, 0.1]}>
        <group rotation-z={-Math.PI / 2}>
          <Solid material={mat.steel} make={() => turned([[0, 0], [0.42, 0], [0.42, 0.16], [0.36, 0.16], [0.36, 0.13], [0.3, 0.13], [0.3, 0.16], [0, 0.16]], { closed: false })} />
          <Solid material={mat.bright} make={() => turned([[0, 0.16], [0.2, 0.16], [0.2, 0.42], [0.15, 0.42], [0.15, 0.58], [0, 0.58]], { closed: false })} />
        </group>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-x={(i * Math.PI * 2) / 3}><Box size={[0.14, 0.18, 0.1]} at={[0.22, 0.28, 0]} material={mat.dark} r={0.01} /></group>
        ))}
      </group>
      <Box size={[1.2, 0.08, 0.34]} at={[0, 0.92, 0.36]} material={mat.bright} r={0.01} />
      <group name={MOVING} ref={turret}>
        <Box size={[0.38, 0.2, 0.4]} at={[0.06, 1.04, 0.36]} material={mat.dark} />
        <Box size={[0.3, 0.16, 0.3]} at={[0.06, 1.21, 0.38]} material={mat.green} />
        <Box size={[0.05, 0.05, 0.26]} at={[-0.04, 1.32, 0.33]} material={mat.zinc} r={0.005} />
        <Sparks position={[-0.05, 1.34, 0.24]} aim={[0.5, 0.9, 0.9]} count={50} size={0.75} running={!still} />
      </group>
      {/* Control desk on the right */}
      <Box size={[0.52, 0.94, 0.06]} at={[1.02, 1.44, 0.67]} material={mat.deep} />
      <mesh position={[1.02, 1.66, 0.705]} material={mat.screen}><planeGeometry args={[0.42, 0.3]} /></mesh>
      {[0.09, 0.03, -0.03, -0.09].map((y, i) => <mesh key={y} position={[0.98 + i * 0.01, 1.66 + y, 0.707]} material={mat.deep}><planeGeometry args={[0.26 - i * 0.04, 0.018]} /></mesh>)}
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[0.99 + (i % 4) * 0.06, 1.4 - Math.floor(i / 4) * 0.055, 0.71]} material={i === 12 ? mat.green : mat.white}><boxGeometry args={[0.042, 0.036, 0.014]} /></mesh>)}
      <mesh position={[0.87, 1.32, 0.73]} rotation-x={Math.PI / 2} material={mat.orange}><cylinderGeometry args={[0.055, 0.055, 0.06, 32]} /></mesh>
    </group>
  );
}

/** Knee-type mill. The two on the site differ in head, colour and pendant. */
function KneeMill({ still, body, swivel }: MachineProps & { body: THREE.Material; swivel: boolean }) {
  const table = useRef<THREE.Group>(null);
  const cutter = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (still || !table.current || !cutter.current) return;
    table.current.position.x = Math.sin(clock.elapsedTime * 0.6) * 0.24;
    cutter.current.rotation.y += delta * 20;
  });
  return (
    <group>
      <Box size={[1.15, 0.16, 1.4]} at={[0, 0.08, 0.05]} material={mat.deep} />
      <Box size={[0.66, 1.75, 0.6]} at={[0, 1.0, -0.38]} material={body} r={0.06} />
      <Box size={[0.52, 0.36, 1.05]} at={[0, 1.88, -0.12]} material={body} r={0.06} />
      <Box size={[0.12, 0.9, 0.05]} at={[0, 0.95, -0.06]} material={mat.bright} r={0.01} />
      {/* Knee and table */}
      <Box size={[0.52, 0.44, 0.62]} at={[0, 0.72, 0.24]} material={body} r={0.04} />
      <mesh position={[0, 0.32, 0.26]} material={mat.bright} castShadow><cylinderGeometry args={[0.055, 0.055, 0.4, 28]} /></mesh>
      <Box size={[0.46, 0.1, 0.5]} at={[0, 0.98, 0.28]} material={mat.dark} />
      <Wheel at={[-0.12, 0.72, 0.6]} r={0.12} />
      <Wheel at={[0.3, 0.66, 0.3]} turn={[0, Math.PI / 2, 0]} r={0.1} />
      <group name={MOVING} ref={table}>
        <Box size={[1.75, 0.1, 0.36]} at={[0, 1.07, 0.3]} material={mat.steel} r={0.012} />
        {[-0.09, 0, 0.09].map((z) => <Box key={z} size={[1.72, 0.012, 0.022]} at={[0, 1.122, 0.3 + z]} material={mat.black} r={0.004} />)}
        {[-0.94, 0.94].map((x) => <Wheel key={x} at={[x, 1.05, 0.3]} turn={[0, Math.PI / 2, 0]} />)}
        <Box size={[0.5, 0.12, 0.2]} at={[0, 1.18, 0.3]} material={mat.bright} r={0.008} />
        <Box size={[0.08, 0.16, 0.26]} at={[-0.3, 1.2, 0.3]} material={mat.dark} r={0.01} />
        <Box size={[0.08, 0.16, 0.26]} at={[0.3, 1.2, 0.3]} material={mat.dark} r={0.01} />
      </group>
      {/* Head */}
      <group position={[0, 1.78, 0.3]}>
        {swivel && <group rotation-x={Math.PI / 2} position={[0, 0.08, 0.02]}><Solid material={mat.steel} make={() => plate(disc(0.24), 0.12, boltCircle(8, 0.19, 0.016))} /></group>}
        <Box size={[0.32, swivel ? 0.62 : 0.52, 0.3]} at={[0, 0.06, 0.05]} material={swivel ? mat.white : body} r={0.05} />
        <mesh position={[0, 0.5, 0.05]} material={mat.deep} castShadow><cylinderGeometry args={[0.13, 0.13, 0.3, 36]} /></mesh>
        <Wheel at={[0.19, 0.02, 0.12]} turn={[0, Math.PI / 2, 0]} r={0.09} />
        <group name={MOVING} ref={cutter} position-z={0.02}>
          <Solid material={mat.bright} make={() => turned([[0, -0.44], [0.07, -0.44], [0.09, -0.36], [0.09, -0.18], [0, -0.18]], { closed: false })} />
          <Solid material={mat.zinc} make={() => turned([[0, -0.545], [0.03, -0.545], [0.03, -0.43], [0, -0.43]], { closed: false, chamfer: 0.004, segments: 5 })} />
        </group>
      </group>
      <Sparks position={[0, 1.24, 0.34]} aim={[0.9, 0.6, 0.8]} count={50} size={0.8} running={!still} />
      {swivel && (
        <>
          <Box size={[0.75, 0.05, 0.05]} at={[0.62, 2.06, 0.1]} material={mat.dark} />
          <Box size={[0.05, 0.46, 0.05]} at={[0.97, 1.85, 0.1]} material={mat.dark} />
          <group scale={0.75} position={[0.97, 1.45, 0.14]}><ControlPanel position={[0, 0, 0]} rotation={[0, -0.25, 0]} /></group>
        </>
      )}
    </group>
  );
}

export const M1tr = ({ still }: MachineProps) => <KneeMill still={still} body={mat.white} swivel />;
export const VerticalMill = ({ still }: MachineProps) => <KneeMill still={still} body={mat.green} swivel={false} />;

/** Double-column planer: the long table strokes under a fixed tool. */
export function Planer({ still }: MachineProps) {
  const table = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (still || !table.current || !head.current) return;
    const t = clock.elapsedTime * 0.35;
    const stroke = t % 1;
    // Slow cut forward, quick return; the tool steps across after each stroke.
    table.current.position.z = stroke < 0.7 ? -0.35 + stroke : 0.35 - ((stroke - 0.7) / 0.3) * 0.7;
    head.current.position.x = (((Math.floor(t) % 8) - 3.5) / 3.5) * 0.24;
    head.current.position.y = stroke < 0.7 ? 0 : 0.05;
  });
  return (
    <group>
      <Box size={[0.95, 0.62, 2.7]} at={[0, 0.31, 0.1]} material={mat.green} r={0.04} />
      <Box size={[0.97, 0.1, 2.72]} at={[0, 0.06, 0.1]} material={mat.deep} />
      {[-0.32, 0.32].map((x) => <Box key={x} size={[0.12, 0.05, 2.6]} at={[x, 0.64, 0.1]} material={mat.bright} r={0.008} />)}
      <group name={MOVING} ref={table}>
        <Box size={[0.98, 0.14, 1.9]} at={[0, 0.74, 0.1]} material={mat.steel} r={0.012} />
        {[-0.3, -0.1, 0.1, 0.3].map((x) => <Box key={x} size={[0.035, 0.012, 1.88]} at={[x, 0.812, 0.1]} material={mat.black} r={0.004} />)}
        <Box size={[0.66, 0.2, 1.2]} at={[0, 0.91, 0.1]} material={mat.bright} r={0.008} />
        {Array.from({ length: 6 }, (_, i) => <Box key={i} size={[0.03, 0.012, 1.19]} at={[-0.25 + i * 0.1, 1.012, 0.1]} material={mat.dark} r={0.003} />)}
      </group>
      {[-0.74, 0.74].map((x) => (
        <group key={x}>
          <Box size={[0.32, 2.1, 0.5]} at={[x, 1.05, -0.35]} material={mat.green} r={0.04} />
          <Box size={[0.16, 1.35, 0.04]} at={[x, 1.35, -0.09]} material={mat.orange} r={0.008} />
          <mesh position={[x, 1.35, -0.05]} material={mat.bright}><cylinderGeometry args={[0.022, 0.022, 1.35, 20]} /></mesh>
        </group>
      ))}
      <Box size={[1.85, 0.26, 0.5]} at={[0, 2.2, -0.35]} material={mat.green} r={0.05} />
      <Box size={[1.85, 0.26, 0.16]} at={[0, 1.42, 0]} material={mat.white} r={0.02} />
      {[1.49, 1.35].map((y) => <Box key={y} size={[1.8, 0.035, 0.03]} at={[0, y, 0.09]} material={mat.bright} r={0.006} />)}
      <group name={MOVING} ref={head}>
        <Box size={[0.3, 0.4, 0.12]} at={[0, 1.42, 0.14]} material={mat.dark} />
        <Box size={[0.17, 0.42, 0.12]} at={[0, 1.33, 0.24]} material={mat.orange} />
        <Wheel at={[0, 1.7, 0.18]} turn={[Math.PI / 2, 0, 0]} r={0.09} />
        <Box size={[0.05, 0.16, 0.05]} at={[0, 1.08, 0.24]} material={mat.zinc} r={0.005} />
        <Sparks position={[0, 1.03, 0.26]} aim={[0.4, 0.8, 1.2]} count={36} size={0.7} running={!still} />
      </group>
      {/* Drive motor and belt wheel on top */}
      <group position={[-0.5, 2.5, -0.35]} rotation-z={Math.PI / 2}>
        <Solid material={mat.orange} make={() => turned([[0, -0.2], [0.17, -0.2], [0.17, 0.2], [0, 0.2]], { closed: false })} />
        <Solid material={mat.steel} position={[0, -0.36, 0]} make={() => turned([[0.03, 0], [0.24, 0], [0.24, 0.07], [0.03, 0.07]])} />
      </group>
    </group>
  );
}

/** Drilling machine, band saw, MIG welding set and laser marker. */
export function Supplies({ still }: MachineProps) {
  const drill = useRef<THREE.Group>(null);
  const saw = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    if (still || !drill.current || !saw.current || !beam.current) return;
    const t = clock.elapsedTime;
    drill.current.position.y = -0.12 * Math.max(0, Math.sin(t));
    drill.current.rotation.y += delta * 18;
    saw.current.rotation.z = 0.2 - 0.17 * (0.5 - 0.5 * Math.cos(t * 0.5));
    beam.current.position.x = Math.sin(t * 6) * 0.05;
    beam.current.position.z = Math.cos(t * 4.3) * 0.05;
  });
  return (
    <group scale={0.88}>
      {/* Radial drill */}
      <group position={[-1.15, 0, -0.1]}>
        <Box size={[0.95, 0.12, 0.6]} at={[0, 0.06, 0]} material={mat.green} />
        <mesh position={[0.28, 1.1, -0.05]} material={mat.bright} castShadow><cylinderGeometry args={[0.09, 0.09, 2, 40]} /></mesh>
        <Box size={[0.26, 0.42, 0.28]} at={[0.28, 1.5, -0.05]} material={mat.green} r={0.04} />
        <Box size={[0.75, 0.18, 0.16]} at={[-0.06, 1.55, -0.02]} material={mat.green} r={0.02} />
        <Box size={[0.28, 0.42, 0.3]} at={[-0.2, 1.5, 0.05]} material={mat.white} r={0.04} />
        <Wheel at={[-0.2, 1.45, 0.24]} r={0.11} />
        <Box size={[0.36, 0.28, 0.36]} at={[-0.2, 0.26, 0.06]} material={mat.steel} r={0.012} />
        <Box size={[0.2, 0.12, 0.16]} at={[-0.2, 0.46, 0.06]} material={mat.bright} r={0.008} />
        <group position={[-0.2, 0, 0.06]}>
          <group name={MOVING} ref={drill}>
            <Solid material={mat.bright} make={() => turned([[0, 0.66], [0.02, 0.68], [0.02, 0.98], [0.055, 1.0], [0.055, 1.42], [0, 1.42]], { closed: false, chamfer: 0.004, segments: 24 })} />
          </group>
        </group>
      </group>
      {/* Band saw */}
      <group position={[0.05, 0, -0.35]}>
        <Box size={[0.8, 0.72, 0.48]} at={[0, 0.36, 0]} material={mat.deep} />
        <Box size={[1.0, 0.06, 0.52]} at={[0, 0.76, 0]} material={mat.dark} />
        <mesh position={[0.05, 0.88, 0.1]} rotation-x={Math.PI / 2} material={mat.bright} castShadow><cylinderGeometry args={[0.075, 0.075, 0.55, 36]} /></mesh>
        <group name={MOVING} ref={saw} position={[-0.42, 0.95, 0]}>
          <Box size={[0.95, 0.12, 0.1]} at={[0.45, 0.16, 0]} material={mat.orange} r={0.03} />
          {[0.05, 0.85].map((x) => <mesh key={x} position={[x, 0.09, 0]} rotation-x={Math.PI / 2} material={mat.orange} castShadow><cylinderGeometry args={[0.18, 0.18, 0.1, 40]} /></mesh>)}
          <Box size={[0.82, 0.03, 0.012]} at={[0.45, -0.075, 0]} material={mat.bright} r={0.003} />
        </group>
      </group>
      {/* MIG welding set */}
      <group position={[0.25, 0, 0.55]} rotation-y={-0.3}>
        <Box size={[0.34, 0.56, 0.6]} at={[0, 0.38, 0]} material={mat.orange} r={0.03} />
        <Box size={[0.28, 0.2, 0.02]} at={[0, 0.52, 0.31]} material={mat.black} r={0.006} />
        {[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.52, 0.33]} rotation-x={Math.PI / 2} material={mat.white}><cylinderGeometry args={[0.028, 0.028, 0.03, 24]} /></mesh>)}
        <Box size={[0.24, 0.03, 0.4]} at={[0, 0.72, 0]} material={mat.black} r={0.012} />
        {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0.1, -0.2]} rotation-z={Math.PI / 2} material={mat.black} castShadow><cylinderGeometry args={[0.1, 0.1, 0.05, 32]} /></mesh>)}
        <mesh position={[0.1, 0.025, 0.55]} rotation-x={Math.PI / 2} material={mat.black}><torusGeometry args={[0.16, 0.018, 10, 48]} /></mesh>
        <mesh position={[0.1, 0.055, 0.55]} rotation-x={Math.PI / 2} material={mat.black}><torusGeometry args={[0.14, 0.018, 10, 48]} /></mesh>
      </group>
      {/* Laser marking machine */}
      <group position={[1.2, 0, 0]}>
        <Box size={[0.75, 0.82, 0.55]} at={[0, 0.45, 0]} />
        <Box size={[0.3, 0.6, 0.02]} at={[0.18, 0.45, 0.28]} material={mat.green} r={0.008} />
        <Box size={[0.8, 0.04, 0.6]} at={[0, 0.88, 0]} material={mat.deep} />
        <Box size={[0.08, 0.62, 0.08]} at={[-0.24, 1.2, -0.16]} material={mat.steel} />
        <Box size={[0.14, 0.13, 0.5]} at={[-0.24, 1.46, 0]} r={0.02} />
        <mesh position={[-0.24, 1.36, 0.18]} material={mat.dark}><cylinderGeometry args={[0.05, 0.05, 0.1, 28]} /></mesh>
        <Box size={[0.24, 0.05, 0.24]} at={[-0.24, 0.93, 0.16]} material={mat.bright} r={0.006} />
        <group position={[-0.24, 1.13, 0.18]}>
          <mesh name={MOVING} ref={beam}><cylinderGeometry args={[0.004, 0.004, 0.36, 8]} /><meshBasicMaterial color={[2.2, 0.6, 0.2]} toneMapped={false} /></mesh>
        </group>
        <Box size={[0.4, 0.28, 0.03]} at={[0.18, 1.16, -0.06]} material={mat.black} r={0.01} />
        <mesh position={[0.18, 1.16, -0.042]} material={mat.screen}><planeGeometry args={[0.36, 0.24]} /></mesh>
        <Box size={[0.05, 0.14, 0.04]} at={[0.18, 0.97, -0.08]} material={mat.black} r={0.006} />
      </group>
    </group>
  );
}

const UPPER = 0.72;
const FORE = 0.68;
const SHOULDER = new THREE.Vector3(-0.62, 1.32, 0);

/** Six-axis measuring arm: two-link reach solved each frame so the probe really follows the housing's rim. */
export function ArmCmm({ still }: MachineProps) {
  const yaw = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const fore = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!yaw.current || !upper.current || !fore.current || !wrist.current) return;
    const t = still ? 0 : clock.elapsedTime * 0.45;
    const index = Math.floor(t);
    const local = t - index;
    const move = Math.min(1, local * 2);
    const a = (index + move * move * (3 - 2 * move)) * (Math.PI / 3);
    const lift = 0.1 * (1 - Math.sin(Math.max(0, local - 0.5) * 2 * Math.PI));
    // Wrist sits straight above the touch point by the length of the probe.
    const dx = 0.35 + Math.cos(a) * 0.215 - SHOULDER.x;
    const dz = Math.sin(a) * 0.215;
    const dy = 1.1 + 0.34 + lift - SHOULDER.y;
    const flat = Math.hypot(dx, dz);
    const reach = Math.min(Math.hypot(flat, dy), (UPPER + FORE) * 0.999);
    const base = Math.atan2(dy, flat);
    const raise = base + Math.acos((UPPER ** 2 + reach ** 2 - FORE ** 2) / (2 * UPPER * reach));
    const bend = Math.acos((UPPER ** 2 + FORE ** 2 - reach ** 2) / (2 * UPPER * FORE)) - Math.PI;
    yaw.current.rotation.y = -Math.atan2(dz, dx);
    upper.current.rotation.z = raise;
    fore.current.rotation.z = bend;
    wrist.current.rotation.z = -raise - bend;
  });
  const joint = (r: number): React.ReactNode => <mesh rotation-x={Math.PI / 2} material={mat.dark} castShadow><cylinderGeometry args={[r, r, r * 2.3, 36]} /></mesh>;
  return (
    <group>
      {[-0.62, 0.62].map((x) => <Box key={x} size={[0.3, 0.62, 0.9]} at={[x, 0.31, 0]} material={mat.deep} />)}
      <Box size={[1.9, 0.22, 1.2]} at={[0, 0.73, 0]} material={mat.granite} r={0.012} />
      <Solid position={[SHOULDER.x, 0.84, 0]} material={mat.bright} make={() => plate(disc(0.19), 0.04, boltCircle(6, 0.155, 0.012))} />
      <Solid position={[SHOULDER.x, 0.88, 0]} material={mat.green} make={() => turned([[0, 0], [0.125, 0], [0.125, 0.3], [0.09, 0.34], [0, 0.34]], { closed: false, chamfer: 0.02 })} />
      <group name={MOVING} ref={yaw} position={SHOULDER}>
        {joint(0.095)}
        <group name={MOVING} ref={upper}>
          <mesh position-x={UPPER / 2} rotation-z={Math.PI / 2} material={mat.white} castShadow><cylinderGeometry args={[0.055, 0.065, UPPER, 32]} /></mesh>
          <mesh position-x={UPPER * 0.3} rotation-z={Math.PI / 2} material={mat.green}><cylinderGeometry args={[0.0665, 0.0665, 0.12, 32]} /></mesh>
          <group name={MOVING} ref={fore} position-x={UPPER}>
            {joint(0.078)}
            <mesh position-x={FORE / 2} rotation-z={Math.PI / 2} material={mat.white} castShadow><cylinderGeometry args={[0.042, 0.052, FORE, 32]} /></mesh>
            <group name={MOVING} ref={wrist} position-x={FORE}>
              {joint(0.056)}
              <Solid position={[0, -0.22, 0]} material={mat.green} make={() => turned([[0, 0], [0.03, 0], [0.045, 0.06], [0.045, 0.2], [0, 0.2]], { closed: false, chamfer: 0.008 })} />
              <mesh position={[0, -0.27, 0]} material={mat.bright}><cylinderGeometry args={[0.006, 0.006, 0.12, 12]} /></mesh>
              <mesh position={[0, -0.33, 0]}><sphereGeometry args={[0.014, 20, 16]} /><meshStandardMaterial color="#E36241" emissive="#E36241" emissiveIntensity={0.8} /></mesh>
            </group>
          </group>
        </group>
      </group>
      <group position={[0.35, 0.84, 0]} scale={0.26}>
        <HousingFlange />
        <group position-y={0.24}><HousingBody /></group>
      </group>
    </group>
  );
}
