'use client';

import { useRef, type ComponentType } from 'react';
import type { DirectionalLight, Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { mix, span } from './kit';
import { Cmm, Grinder, Lathe, Vmc } from './machines';
import { Merged } from './Merged';
import { frame, Stage, type SceneProps } from './Stage';

type Machine = ComponentType<{ still: boolean }>;
const HOME: readonly Machine[] = [Vmc, Lathe, Grinder, Cmm];
/** Machines stand together in the overview and move apart so each one has room beside its text. */
const GAP = [3.1, 9.5] as const;
/** The overview stands long line-ups in rows of this many. */
const ROW = 5;

/** Step 0 shows the whole workshop; each later step stops at one machine. */
function Floor({ list, progress, still }: { list: readonly Machine[]; progress: React.RefObject<number>; still: boolean }) {
  const machines = useRef<Array<Group | null>>([]);
  const sun = useRef<DirectionalLight>(null);
  useFrame((state) => {
    const tall = state.size.width / state.size.height < 0.9;
    const at = progress.current * (list.length + 1);
    const close = span(at, 0.7, 1.2);
    let stop = 0;
    for (let i = 1; i < list.length; i += 1) stop += span(at, i + 0.8, i + 1.2);
    const columns = Math.min(ROW, list.length);
    const x = mix(((columns - 1) / 2) * GAP[0], stop * GAP[1], close);
    machines.current.forEach((group, i) => {
      const row = Math.floor(i / ROW);
      group?.position.set(mix((i % ROW + row / 2) * GAP[0], i * GAP[1], close), 0, mix(-row * 3.4, 0, close));
    });
    if (sun.current) {
      sun.current.position.set(x + 2, 9, 7);
      sun.current.target.position.set(x, 0, 0);
      sun.current.target.updateMatrixWorld();
    }
    // Phones look down the row from its end; wide screens see it face on.
    const wide = columns > 4 ? 1.12 : 1;
    const from = tall ? [-12.5 - x, 4.6, 7] : [-2.4, 3.6 * wide, 15 * wide];
    const distance = tall ? 12 : 6.6;
    frame(
      state,
      [x + mix(from[0], 1.6, close), mix(from[1], 1.9, close), mix(from[2], distance, close)],
      [x, mix(1, 1.2, close), 0],
      tall ? mix(0.06, 0, close) : mix(0, 0.2, close),
      tall ? mix(0.16, -0.17, close) : mix(0.17, 0, close),
    );
  });
  return (
    <>
      <directionalLight ref={sun} intensity={2} color="#fff8f2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      {list.map((Machine, i) => (
        <group key={i} ref={(node) => { machines.current[i] = node; }}><Merged><Machine still={still} /></Merged></group>
      ))}
    </>
  );
}

export default function WorkshopScene({ section, still, onStep, list = HOME }: SceneProps & { list?: readonly Machine[] }) {
  const progress = useRef(0);
  return (
    <Stage section={section} still={still} progress={progress} steps={list.length + 1} onStep={onStep} label="3D workshop with a machining centre, turning lathe, grinder and measuring machine" fallback="/images/f_646d737.jpg">
      <color attach="background" args={['#cfeadb']} />
      <fog attach="fog" args={['#cfeadb', 18, 48]} />
      <Floor list={list} progress={progress} still={still} />
      <mesh rotation-x={-Math.PI / 2} position={[38, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 80]} />
        <meshStandardMaterial color="#b4dcc6" roughness={0.6} />
      </mesh>
      {/* Walkway line on the floor */}
      <mesh rotation-x={-Math.PI / 2} position={[38, 0.004, 1.9]} receiveShadow>
        <planeGeometry args={[200, 0.09]} />
        <meshStandardMaterial color="#E36241" roughness={0.6} />
      </mesh>
    </Stage>
  );
}
