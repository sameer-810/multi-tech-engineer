'use client';

import { use, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

const WIDTH = 384;
const HEIGHT = 512;

/**
 * Reads the finished reflections of <Softboxes />, blurred for every roughness, from public/studio-light.bin:
 * gzipped half floats, all red values, then green, then blue. Working them out in the visitor's browser
 * took most of a second per scene. If the softboxes change, this file has to be made again from them.
 */
async function load(): Promise<THREE.DataTexture | null> {
  try {
    const file = await fetch('/studio-light.bin');
    if (!file.ok || !file.body) return null;
    const planes = new Uint16Array(await new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const size = WIDTH * HEIGHT;
    if (planes.length !== size * 3) return null;
    const pixels = new Uint16Array(size * 4);
    const opaque = THREE.DataUtils.toHalfFloat(1);
    for (let i = 0; i < size; i += 1) pixels.set([planes[i], planes[size + i], planes[size * 2 + i], opaque], i * 4);
    const texture = new THREE.DataTexture(pixels, WIDTH, HEIGHT, THREE.RGBAFormat, THREE.HalfFloatType);
    texture.mapping = THREE.CubeUVReflectionMapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  } catch {
    // Older browsers without DecompressionStream work the reflections out themselves.
    return null;
  }
}

// Loaded once and shared by every scene.
const baked = load();

/** Softbox reflections: machined metal only looks like metal when it has something to reflect. */
function Softboxes() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#26382f']} />
      <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 3, 1]} />
      <Lightformer form="rect" intensity={3.4} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[7, 5, 1]} />
      <Lightformer form="rect" intensity={2.6} color="#88CDA9" position={[6, 1.5, -1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1.8} color="#ff9a76" position={[4, 0, 6]} rotation-y={Math.PI} scale={[2, 5, 1]} />
      <Lightformer form="rect" intensity={0.9} position={[-3.5, 1, 7]} rotation-y={Math.PI} scale={[2, 6, 1]} />
      <Lightformer form="rect" intensity={1} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
    </Environment>
  );
}

export function StudioLight() {
  const texture = use(baked);
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    if (texture) scene.environment = texture;
  }, [scene, texture]);
  return texture ? null : <Softboxes />;
}
