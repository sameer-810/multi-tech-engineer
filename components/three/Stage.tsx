'use client';

import { Component, startTransition, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { clamp01, type Vec3 } from './kit';
import { StudioLight } from './StudioLight';

export interface SceneProps {
  /** The tall scroll section this scene is pinned inside. */
  section: RefObject<HTMLElement | null>;
  still: boolean;
  onStep?: (step: number) => void;
}

interface StageProps extends SceneProps {
  /** Smoothed 0..1 progress through the section, updated every frame. */
  progress: RefObject<number>;
  steps?: number;
  label: string;
  fallback: string;
  children: ReactNode;
}

/** Shows a photo when WebGL is unavailable. */
class Boundary extends Component<{ fallback: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={this.props.fallback} alt="" className="h-full w-full object-cover opacity-40" />;
  }
}

function ScrollDriver({ section, progress, steps = 1, onStep }: Pick<StageProps, 'section' | 'progress' | 'steps' | 'onStep'>) {
  const step = useRef(-1);
  useFrame((_, delta) => {
    if (!section.current) return;
    const box = section.current.getBoundingClientRect();
    const target = clamp01(-box.top / Math.max(1, box.height - window.innerHeight));
    progress.current += (target - progress.current) * (1 - Math.exp(-9 * Math.min(delta, 0.1)));
    const now = Math.min(steps - 1, Math.floor(progress.current * steps + 0.02));
    if (now !== step.current) {
      step.current = now;
      onStep?.(now);
    }
  });
  return null;
}

/** Mounts a scene as low-priority work, so React builds its shapes in short slices between frames. */
function Gradually({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => startTransition(() => setOn(true)), []);
  return on ? children : null;
}

/** Builds every material in the background, hidden models included, so the page never freezes while they are prepared. */
function Warm({ onReady }: { onReady: () => void }) {
  const get = useThree((state) => state.get);
  useEffect(() => {
    let live = true;
    const { gl, scene, camera } = get();
    gl.compileAsync(scene, camera).then(() => {
      if (!live) return;
      // One unseen picture with everything in it, so nothing is sent to the graphics chip for the first time mid-scroll.
      const hidden: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (!object.visible) hidden.push(object);
      });
      hidden.forEach((object) => { object.visible = true; });
      gl.render(scene, camera);
      hidden.forEach((object) => { object.visible = false; });
      onReady();
    });
    return () => {
      live = false;
    };
  }, [get, onReady]);
  return null;
}

export function Stage({ section, progress, steps, onStep, label, fallback, children }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  // Sharpness of the 3D picture; steps down only on devices that cannot keep up.
  const [dpr, setDpr] = useState(() => (typeof window === 'undefined' ? 1 : Math.min(1.5, window.devicePixelRatio)));
  const start = useCallback(() => setReady(true), []);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return undefined;
    // Start loading one screen early; draw continuously only while on screen.
    const early = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const now = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    early.observe(element);
    now.observe(element);
    return () => {
      early.disconnect();
      now.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" role="img" aria-label={label}>
      {near && (
        <Boundary fallback={fallback}>
          <Canvas
            shadows="percentage"
            dpr={dpr}
            className={`transition-opacity duration-500 motion-reduce:transition-none ${ready ? '' : 'opacity-0'}`}
            camera={{ fov: 32, near: 0.1, far: 400, position: [0, 1, 8] }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              // Reading shader logs makes the browser wait for the graphics driver, for seconds on some computers.
              gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
            }}
            frameloop={ready ? (visible ? 'always' : 'demand') : 'never'}
          >
            <ScrollDriver section={section} progress={progress} steps={steps} onStep={onStep} />
            <Gradually>
              <StudioLight />
              {children}
              <Warm onReady={start} />
            </Gradually>
            {ready && visible && <PerformanceMonitor ms={200} iterations={6} bounds={() => [45, 60]} onDecline={() => setDpr((now) => Math.max(0.65, now * 0.8))} />}
          </Canvas>
        </Boundary>
      )}
    </div>
  );
}

const aim = new THREE.Vector3();

/** Points the camera, sliding the picture sideways or up so copy has clear space beside the model. */
export function frame(state: { camera: THREE.Camera; size: { width: number; height: number } }, position: Vec3, target: Vec3, shiftX = 0, shiftY = 0): void {
  const camera = state.camera;
  if (!(camera instanceof THREE.PerspectiveCamera)) return;
  const { width, height } = state.size;
  // Squarer landscape screens step back so the model keeps clear of the text.
  const aspect = width / height;
  const back = aspect < 0.9 ? 1 : Math.max(1, 1.6 / aspect);
  camera.position.set(...position).sub(aim.set(...target)).multiplyScalar(back).add(aim);
  camera.lookAt(...target);
  camera.setViewOffset(width, height, -width * shiftX, -height * shiftY, width, height);
}
