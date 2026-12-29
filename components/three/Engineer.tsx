'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { mat, Solid, type Vec3 } from './kit';
import { MOVING } from './Merged';

// The engineer: 1.8 m tall, feet on y = 0, facing +z, checking a tablet beside the machine.

const cloth = (color: string): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
const wear = {
  skin: new THREE.MeshStandardMaterial({ color: '#9c6644', roughness: 0.6 }),
  hair: cloth('#1a1512'),
  lip: new THREE.MeshStandardMaterial({ color: '#7d4635', roughness: 0.6 }),
  shirt: cloth('#2f6b50'),
  trousers: cloth('#1d2b36'),
  vest: cloth('#E36241'),
  tape: new THREE.MeshStandardMaterial({ color: '#f4f7ee', roughness: 0.3, emissive: '#8f9a86', emissiveIntensity: 0.35 }),
  boots: cloth('#241d19'),
  glove: cloth('#d9dfdc'),
  helmet: new THREE.MeshStandardMaterial({ color: '#f4f8f5', roughness: 0.28 }),
  lens: new THREE.MeshStandardMaterial({ color: '#c9f3dc', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.45 }),
};

function soft(profile: Array<[number, number]>): THREE.LatheGeometry {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(40).map((p) => p.setX(Math.max(0, p.x))), 48);
}

/** Tapered limb segment with rounded joints. */
function Limb({ from, to, r0, r1, material }: { from: Vec3; to: Vec3; r0: number; r1: number; material: THREE.Material }) {
  const { middle, turn, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      middle: a.clone().add(b).multiplyScalar(0.5),
      length: dir.length(),
      turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize()),
    };
  }, [from, to]);
  return (
    <group>
      <mesh position={middle} quaternion={turn} material={material} castShadow>
        <cylinderGeometry args={[r0, r1, length, 28]} />
      </mesh>
      <mesh position={from} material={material} castShadow><sphereGeometry args={[r0, 28, 20]} /></mesh>
      <mesh position={to} material={material} castShadow><sphereGeometry args={[r1, 28, 20]} /></mesh>
    </group>
  );
}

const ARMS: Array<{ side: number; shoulder: Vec3; elbow: Vec3; wrist: Vec3; hand: Vec3 }> = [
  { side: 1, shoulder: [0.2, 1.405, -0.01], elbow: [0.275, 1.14, 0.03], wrist: [0.15, 1.12, 0.27], hand: [0.115, 1.125, 0.335] },
  { side: -1, shoulder: [-0.2, 1.405, -0.01], elbow: [-0.285, 1.16, 0.08], wrist: [-0.12, 1.21, 0.28], hand: [-0.075, 1.225, 0.335] },
];

export default function Engineer({ still, ...props }: { still: boolean; position?: Vec3; rotation?: Vec3 }) {
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tap = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (still || !body.current || !head.current || !tap.current) return;
    const t = clock.elapsedTime;
    body.current.position.y = Math.sin(t * 1.5) * 0.004;
    body.current.rotation.y = Math.sin(t * 0.5) * 0.035;
    // Looks down at the tablet, then up at the cutter.
    const look = Math.max(0, Math.sin(t * 0.55)) ** 0.5;
    head.current.rotation.x = 0.3 - look * 0.28;
    head.current.rotation.y = look * 0.4;
    tap.current.position.y = Math.max(0, Math.sin(t * 5)) * 0.008 * (1 - look);
  });

  return (
    <group {...props}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Limb from={[s * 0.095, 0.93, 0]} to={[s * 0.115, 0.5, 0.025]} r0={0.098} r1={0.068} material={wear.trousers} />
          <Limb from={[s * 0.115, 0.5, 0.025]} to={[s * 0.125, 0.13, -0.02]} r0={0.068} r1={0.056} material={wear.trousers} />
          <RoundedBox args={[0.115, 0.1, 0.29]} radius={0.045} smoothness={5} position={[s * 0.13, 0.052, 0.045]} rotation-y={s * 0.14} material={wear.boots} castShadow />
          <mesh position={[s * 0.125, 0.12, -0.02]} material={wear.boots} castShadow><cylinderGeometry args={[0.066, 0.064, 0.13, 24]} /></mesh>
        </group>
      ))}
      <group name={MOVING} ref={body}>
        <group scale={[1.12, 1, 0.72]}>
          <Solid material={wear.trousers} make={() => soft([[0, 0.84], [0.13, 0.86], [0.175, 0.94], [0.165, 1.04]])} />
          <Solid material={wear.shirt} make={() => soft([[0.16, 1.0], [0.16, 1.1], [0.185, 1.28], [0.195, 1.4], [0.15, 1.48], [0.075, 1.52], [0.06, 1.55]])} />
          <Solid material={wear.vest} make={() => soft([[0.182, 0.97], [0.178, 1.08], [0.2, 1.26], [0.206, 1.38], [0.17, 1.465], [0.115, 1.5]])} />
          {[1.07, 1.22].map((y, i) => (
            <mesh key={y} position-y={y} material={wear.tape}><cylinderGeometry args={[0.185 + i * 0.0145, 0.1825 + i * 0.013, 0.042, 48, 1, true]} /></mesh>
          ))}
          <mesh position-y={1.0} material={wear.boots}><cylinderGeometry args={[0.184, 0.184, 0.035, 48, 1, true]} /></mesh>
        </group>
        {/* Reflective braces and vest opening */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.115, 1.335, 0.128]} rotation={[-0.05, s * 0.45, 0]} material={wear.tape}><boxGeometry args={[0.04, 0.2, 0.012]} /></mesh>
        ))}
        <mesh position={[0, 1.24, 0.1455]} rotation-x={0.03} material={wear.shirt}><boxGeometry args={[0.018, 0.44, 0.01]} /></mesh>

        {ARMS.map((arm) => (
          <group key={arm.side}>
            <Limb from={arm.shoulder} to={arm.elbow} r0={0.066} r1={0.05} material={wear.shirt} />
            <Limb from={arm.elbow} to={arm.wrist} r0={0.05} r1={0.036} material={wear.shirt} />
          </group>
        ))}
        {/* Left hand holds the tablet, right hand taps it */}
        <mesh position={ARMS[0].hand} rotation={[0.3, 0.4, 0]} scale={[0.8, 0.55, 1.15]} material={wear.glove} castShadow><sphereGeometry args={[0.052, 24, 16]} /></mesh>
        <group name={MOVING} ref={tap}>
          <mesh position={ARMS[1].hand} rotation={[0.2, 0.5, 0]} scale={[0.75, 0.6, 1.1]} material={wear.glove} castShadow><sphereGeometry args={[0.05, 24, 16]} /></mesh>
          <Limb from={[-0.055, 1.222, 0.365]} to={[-0.03, 1.193, 0.405]} r0={0.013} r1={0.011} material={wear.glove} />
        </group>
        <group position={[0.02, 1.165, 0.4]} rotation-x={0.75}>
          <RoundedBox args={[0.26, 0.012, 0.19]} radius={0.006} material={mat.black} castShadow />
          <mesh position-y={0.008} rotation-x={-Math.PI / 2} material={mat.screen}><planeGeometry args={[0.235, 0.165]} /></mesh>
        </group>

        <mesh position={[0, 1.55, -0.005]} material={wear.skin}><cylinderGeometry args={[0.05, 0.058, 0.12, 28]} /></mesh>
        <group name={MOVING} ref={head} position={[0, 1.6, 0]} rotation-x={0.25}>
          <Solid material={wear.skin} scale={[0.92, 1, 1.06]} make={() => soft([[0, -0.03], [0.045, -0.022], [0.078, 0.025], [0.096, 0.09], [0.098, 0.15], [0.07, 0.21], [0, 0.235]])} />
          <mesh position={[0, 0.075, 0.1]} rotation-x={-0.3} scale={[0.7, 1.35, 0.8]} material={wear.skin}><sphereGeometry args={[0.017, 20, 16]} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.091, 0.085, 0]} scale={[0.45, 1.1, 0.75]} material={wear.skin}><sphereGeometry args={[0.026, 20, 16]} /></mesh>
              <mesh position={[s * 0.034, 0.128, 0.0935]} rotation-z={s * -0.1} material={wear.hair}><boxGeometry args={[0.036, 0.007, 0.01]} /></mesh>
              <mesh position={[s * 0.034, 0.102, 0.09]} material={wear.hair}><sphereGeometry args={[0.0095, 16, 12]} /></mesh>
              <mesh position={[s * 0.086, 0.112, 0.045]} material={mat.black}><boxGeometry args={[0.006, 0.01, 0.11]} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.052, 0.094]} rotation-z={Math.PI / 2} scale={[1, 1, 0.6]} material={wear.hair}><capsuleGeometry args={[0.0065, 0.036, 6, 12]} /></mesh>
          <mesh position={[0, 0.034, 0.088]} scale={[1, 0.3, 0.4]} material={wear.lip}><sphereGeometry args={[0.018, 20, 12]} /></mesh>
          {/* Hairline below the helmet */}
          <mesh position={[0, 0.105, -0.018]} scale={[0.94, 1, 1]} material={wear.hair}><sphereGeometry args={[0.1, 32, 20, Math.PI, Math.PI, 0.9, 1.1]} /></mesh>
          <mesh position={[0, 0.102, 0.0]} material={wear.lens}><cylinderGeometry args={[0.112, 0.108, 0.052, 40, 1, true, -0.85, 1.7]} /></mesh>
          {/* Helmet */}
          <group position={[0, 0.142, -0.004]} rotation-x={-0.06} scale={[0.95, 1, 1.12]}>
            <Solid material={wear.helmet} make={() => soft([[0.121, -0.005], [0.12, 0.03], [0.108, 0.075], [0.075, 0.115], [0.03, 0.132], [0, 0.134]])} />
            <mesh position={[0, 0.002, 0.028]} scale={[1, 1, 1.15]} material={wear.helmet} castShadow><cylinderGeometry args={[0.127, 0.131, 0.009, 48]} /></mesh>
            <mesh position-y={0.004} rotation-y={Math.PI / 2} scale={[1, 1.06, 1]} material={mat.green}><torusGeometry args={[0.1265, 0.008, 10, 48, Math.PI]} /></mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
