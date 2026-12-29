'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Name for any group or mesh that is animated, so it is kept apart from the fixed parts around it. */
export const MOVING = 'moving';

interface Batch {
  material: THREE.Material;
  cast: boolean;
  receive: boolean;
  parts: THREE.BufferGeometry[];
}

/** Copy of a mesh's shape in the space of the group it will be merged into. */
function placed(mesh: THREE.Mesh, toRoot: THREE.Matrix4): THREE.BufferGeometry {
  const source = mesh.geometry;
  const count = source.getAttribute('position').count;
  const copy = new THREE.BufferGeometry();
  copy.setAttribute('position', source.getAttribute('position').clone());
  copy.setAttribute('normal', source.getAttribute('normal').clone());
  copy.setAttribute('uv', source.getAttribute('uv')?.clone() ?? new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  copy.setIndex(source.index ? Array.from(source.index.array) : Array.from({ length: count }, (_, i) => i));
  return copy.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld));
}

/** Joins the fixed meshes under root into one mesh per material, then does the same inside each moving group. */
function merge(root: THREE.Object3D, undo: Array<() => void>): void {
  const toRoot = root.matrixWorld.clone().invert();
  const batches = new Map<string, Batch>();
  const movers: THREE.Object3D[] = [];
  const visit = (parent: THREE.Object3D): void => parent.children.forEach((child) => {
    if (child.name === MOVING) {
      if (!(child instanceof THREE.Mesh)) movers.push(child);
      return;
    }
    if (child instanceof THREE.Mesh && !(child instanceof THREE.InstancedMesh) && child.material instanceof THREE.Material && !child.material.transparent) {
      const key = `${child.material.uuid}${child.castShadow}${child.receiveShadow}`;
      const batch: Batch = batches.get(key) ?? { material: child.material, cast: child.castShadow, receive: child.receiveShadow, parts: [] };
      batch.parts.push(placed(child, toRoot));
      batches.set(key, batch);
      // No layer means not drawn, while its children still are.
      child.layers.disableAll();
      undo.push(() => child.layers.set(0));
    }
    visit(child);
  });
  visit(root);
  batches.forEach(({ material, cast, receive, parts }) => {
    const mesh = new THREE.Mesh(mergeGeometries(parts), material);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    root.add(mesh);
    undo.push(() => {
      root.remove(mesh);
      mesh.geometry.dispose();
    });
  });
  movers.forEach((mover) => merge(mover, undo));
}

/** Draws a model of many small fixed parts in a few calls. Anything animated inside must be named MOVING. */
export function Merged({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (!root.current) return undefined;
    const undo: Array<() => void> = [];
    root.current.updateWorldMatrix(true, true);
    merge(root.current, undo);
    return () => undo.forEach((step) => step());
  }, []);
  return <group ref={root}>{children}</group>;
}
