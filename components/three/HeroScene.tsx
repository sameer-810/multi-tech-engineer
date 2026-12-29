'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Engineer from './Engineer';
import { mix, smooth } from './kit';
import { Vmc } from './machines';
import { Merged } from './Merged';
import { frame, Stage, type SceneProps } from './Stage';

/** Scrolling moves the camera from the engineer beside the machine to the cutter itself. */
function Rig({ progress, still }: { progress: React.RefObject<number>; still: boolean }) {
  const drift = useRef({ x: 0, y: 0 });
  useFrame((state) => {
    const p = smooth(progress.current);
    const tall = state.size.width / state.size.height < 0.9;
    if (!still) {
      drift.current.x += (state.pointer.x * 0.25 - drift.current.x) * 0.04;
      drift.current.y += (state.pointer.y * 0.12 - drift.current.y) * 0.04;
    }
    const back = tall ? 1.9 : 1;
    frame(
      state,
      [mix(-0.75 * back, 0.55, p) + drift.current.x, mix(1.75, 1.62, p) + drift.current.y, mix(7.5 * back, tall ? 3.1 : 2.2, p)],
      [mix(-0.03, 0, p), mix(1.3, 1.08, p), mix(0.2, 0.15, p)],
      tall ? mix(0.03, 0, p) : mix(0.215, 0, p),
      tall ? mix(0.17, 0, p) : 0,
    );
  });
  return null;
}

export default function HeroScene({ section, still, onStep }: SceneProps) {
  const progress = useRef(0);
  return (
    <Stage section={section} still={still} progress={progress} steps={6} onStep={onStep} label="3D model of an engineer beside a machining centre cutting a gear" fallback="/images/f_646d737.jpg">
      <color attach="background" args={['#0c271c']} />
      <fog attach="fog" args={['#0c271c', 14, 32]} />
      <Rig progress={progress} still={still} />
      <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#fff4ec" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.0003} shadow-normalBias={0.02} />
      <pointLight position={[-3.4, 2.4, -1.4]} intensity={9} color="#88CDA9" />
      <Merged>
        <Vmc still={still} />
        <Engineer still={still} position={[-1.5, 0, 0.95]} rotation={[0, 0.75, 0]} />
      </Merged>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[24, 64]} />
        <meshStandardMaterial color="#123526" roughness={0.95} />
      </mesh>
    </Stage>
  );
}
