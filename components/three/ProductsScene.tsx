'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clamp01, span } from './kit';
import { SHOW } from './parts';
import { frame, Stage, type SceneProps } from './Stage';

/** Six products on a scroll-driven carousel. Each plays its own machining or assembly motion while centred. */
function Carousel({ progress, still }: { progress: React.RefObject<number>; still: boolean }) {
  const slots = useRef<Array<THREE.Group | null>>([]);
  const lamp = useRef<THREE.PointLight>(null);
  const local = (i: number): number => progress.current * SHOW.length - i;

  useFrame((state) => {
    const tall = state.size.width / state.size.height < 0.9;
    frame(state, [0, 0.35, tall ? 14 : 8.2], [0, 0, 0], tall ? 0 : 0.2, tall ? -0.17 : 0);
    if (lamp.current) {
      // Always in the scene and only dimmed: adding a light mid-scroll would rebuild every shader.
      const t = still ? 0.8 : state.clock.elapsedTime * 0.9;
      lamp.current.position.set(Math.cos(t) * 2.6, 1.2 + Math.sin(t) * 1.4, 2);
      lamp.current.intensity = 26 * span(local(SHOW.length - 1), 0, 0.2);
    }
    slots.current.forEach((slot, i) => {
      if (!slot) return;
      const q = local(i);
      const enter = i === 0 ? 1 : span(q, -0.12, 0.14);
      const leave = i === SHOW.length - 1 ? 0 : span(q, 0.88, 1.14);
      slot.visible = enter > 0 && leave < 1;
      slot.position.set((1 - enter) * 4.5 - leave * 4.5, (leave - (1 - enter)) * 0.8, 0);
      slot.scale.setScalar(Math.max(0.001, enter * (1 - leave)));
      slot.rotation.y = (q - 0.5) * 0.9 + (still ? 0 : state.pointer.x * 0.18);
      slot.rotation.x = still ? 0 : -state.pointer.y * 0.1;
    });
  });

  return (
    <>
      <pointLight ref={lamp} color="#ffd9c8" distance={7} intensity={0} />
      {SHOW.map((Part, i) => (
        <group key={i} ref={(node) => { slots.current[i] = node; }}>
          <Part at={() => clamp01((local(i) - 0.14) / 0.7)} still={still} />
        </group>
      ))}
    </>
  );
}

export default function ProductsScene({ section, still, onStep }: SceneProps) {
  const progress = useRef(0);
  return (
    <Stage section={section} still={still} progress={progress} steps={SHOW.length} onStep={onStep} label="Six machined products in 3D" fallback="/images/f_646d737.jpg">
      <color attach="background" args={['#0c271c']} />
      <directionalLight position={[-6, 4, 2]} intensity={1.5} color="#fff4ec" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <Carousel progress={progress} still={still} />
      <mesh position={[0, 0, -4.5]}>
        <circleGeometry args={[4.6, 96]} />
        <meshBasicMaterial color="#15402e" toneMapped={false} />
      </mesh>
    </Stage>
  );
}
