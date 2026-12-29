'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// Shared materials, machining-style geometry helpers and small effects.
// Loaded in the browser only (scenes are imported with ssr: false).
// Every part is modelled around the Y axis, like a workpiece in a lathe.

export type Vec3 = [number, number, number];
export type Hole = [x: number, y: number, radius: number];

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
export const smooth = (t: number): number => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
/** Eased 0..1 position of t inside the window a..b. */
export const span = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Fine parallel tool marks, so steel reads as machined rather than plastic. */
function toolMarks(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(170,170,170)';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 1) {
      const shade = 120 + Math.floor(Math.random() * 110);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.55)`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 2);
  texture.anisotropy = 8;
  return texture;
}

const marks = toolMarks();
const metal = (color: string, roughness: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, roughnessMap: marks });
const paint = (color: string, roughness = 0.45): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.05, roughness });

export const mat = {
  steel: metal('#b3bdb9', 0.46),
  bright: metal('#d3dbd8', 0.26),
  dark: metal('#6d7a76', 0.5),
  bolt: metal('#39443f', 0.5),
  zinc: metal('#cdb06c', 0.42),
  white: paint('#e9f0ec'),
  green: paint('#88CDA9'),
  deep: paint('#173d2d'),
  orange: paint('#E36241'),
  black: paint('#18211d', 0.6),
  granite: paint('#3c4a45', 0.25),
  screen: new THREE.MeshBasicMaterial({ color: '#a9f0ca' }),
  glass: new THREE.MeshStandardMaterial({ color: '#d5f5e4', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }),
};

/** Solid of revolution with crisp, lightly chamfered edges. Profile is [radius, y], outside edge going up. */
export function turned(profile: Array<[number, number]>, { chamfer = 0.015, closed = true, segments = 96 } = {}): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const out: THREE.Vector2[] = [];
  pts.forEach((p, i) => {
    if (!closed && (i === 0 || i === pts.length - 1)) {
      out.push(p);
      return;
    }
    // Doubled points keep each face flat-shaded; the short segment between them is the chamfer.
    [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]].forEach((other) => {
      const cut = p.clone().lerp(other, Math.min(0.3, chamfer / Math.max(p.distanceTo(other), 1e-6)));
      out.push(cut, cut.clone());
    });
  });
  if (closed) out.push(out[0].clone());
  return new THREE.LatheGeometry(out, segments);
}

const boxes = new Map<string, THREE.BufferGeometry>();

/** Box with rounded edges. Equal boxes share one geometry. */
export function roundedBox([w, h, d]: Vec3, radius: number): THREE.BufferGeometry {
  const key = `${w},${h},${d},${radius}`;
  const known = boxes.get(key);
  if (known) return known;
  const box = new RoundedBoxGeometry(w, h, d, 2, radius);
  box.clearGroups();
  // Texture in metres, so tool marks have the same scale on every size of box.
  const { position, normal, uv } = box.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const [x, y, z] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))];
    if (x > y && x > z) uv.setXY(i, position.getZ(i), position.getY(i));
    else uv.setXY(i, position.getX(i), y > z ? position.getZ(i) : position.getY(i));
  }
  boxes.set(key, box);
  return box;
}

export function disc(radius: number): THREE.Shape {
  return new THREE.Shape().absarc(0, 0, radius, 0, Math.PI * 2, false);
}

export function chamferedSquare(half: number, cut: number): THREE.Shape {
  const c = half - cut;
  return new THREE.Shape([[c, -half], [half, -c], [half, c], [c, half], [-c, half], [-half, c], [-half, -c], [-c, -half]].map(([x, y]) => new THREE.Vector2(x, y)));
}

export function gearShape(teeth: number, root: number, tip: number): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    ([[-0.29, root], [-0.13, tip], [0.13, tip], [0.29, root]] as const).forEach(([k, r]) => {
      const a = (i + k) * step;
      pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    });
  }
  return new THREE.Shape(pts);
}

export const boltCircle = (count: number, radius: number, hole: number, start = 0): Hole[] =>
  Array.from({ length: count }, (_, i) => {
    const a = start + (i / count) * Math.PI * 2;
    return [Math.cos(a) * radius, Math.sin(a) * radius, hole];
  });

export function arcSlot(radius: number, width: number, from: number, to: number): THREE.Path {
  const path = new THREE.Path();
  path.absarc(0, 0, radius + width / 2, from, to, false);
  path.absarc(Math.cos(to) * radius, Math.sin(to) * radius, width / 2, to, to + Math.PI, false);
  path.absarc(0, 0, radius - width / 2, to, from, true);
  path.absarc(Math.cos(from) * radius, Math.sin(from) * radius, width / 2, from + Math.PI, from + Math.PI * 2, false);
  return path;
}

/** Milled plate standing on y = 0, with drilled holes and bevelled edges. */
export function plate(shape: THREE.Shape, depth: number, holes: Hole[] = [], slots: THREE.Path[] = [], bevel = 0.012): THREE.BufferGeometry {
  shape.holes = [...holes.map(([x, y, r]) => new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true)), ...slots];
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    curveSegments: 40,
  });
  geometry.translate(0, 0, bevel);
  geometry.rotateX(-Math.PI / 2);
  return toCreasedNormals(geometry, 0.5);
}

/** Threaded rod profile between two heights. */
export function threaded(radius: number, y0: number, y1: number, pitch = 0.05): THREE.LatheGeometry {
  const pts = [new THREE.Vector2(0, y0)];
  for (let y = y0; y < y1; y += pitch) pts.push(new THREE.Vector2(radius * 0.86, y), new THREE.Vector2(radius, y + pitch / 2));
  pts.push(new THREE.Vector2(radius * 0.86, y1), new THREE.Vector2(0, y1));
  return new THREE.LatheGeometry(pts, 48);
}

/** Hex bolt: washer face at y = 0, head above, shank below. */
export function boltGeometry(size: number, length: number): THREE.BufferGeometry {
  const head = new THREE.CylinderGeometry(size * 1.75, size * 1.75, size * 1.3, 6).toNonIndexed();
  head.translate(0, size * 0.95, 0);
  head.computeVertexNormals();
  const washer = new THREE.CylinderGeometry(size * 2.2, size * 2.2, size * 0.3, 32).toNonIndexed();
  washer.translate(0, size * 0.15, 0);
  const shank = new THREE.CylinderGeometry(size, size, length, 20).toNonIndexed();
  shank.translate(0, -length / 2, 0);
  return mergeGeometries([head, washer, shank]);
}

interface MeshOfProps {
  make: () => THREE.BufferGeometry;
  material?: THREE.Material;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
}

/** A mesh whose geometry is built once. */
export function Solid({ make, material = mat.steel, ...rest }: MeshOfProps) {
  // Geometry depends only on the component's own constants, so it is built a single time.
  const geometry = useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geometry} material={material} castShadow receiveShadow {...rest} />;
}

interface SparksProps {
  position: Vec3;
  /** Main direction the sparks leave the cutter. */
  aim?: Vec3;
  count?: number;
  size?: number;
  running: boolean;
}

/** Hot chips thrown from a cutter, drawn as stretched instances that fall under gravity. */
export function Sparks({ position, aim = [1, 0.7, 0.8], count = 90, size = 1, running }: SparksProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const chips = useMemo(
    () => Array.from({ length: count }, (_, i) => ({ age: -i / count, life: 0.45, p: new THREE.Vector3(), v: new THREE.Vector3() })),
    [count],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ahead = useMemo(() => new THREE.Vector3(), []);
  const reach = useMemo(() => new THREE.Sphere(new THREE.Vector3(), 2.5 * size), [size]);
  const seen = useRef(true);

  useFrame((_, delta) => {
    // Chips off screen stand still, which costs nothing.
    if (!mesh.current || !seen.current) return;
    seen.current = false;
    const dt = Math.min(delta, 0.05);
    chips.forEach((chip, i) => {
      chip.age += dt;
      if (chip.age > chip.life && running) {
        chip.age = 0;
        chip.life = 0.25 + Math.random() * 0.45;
        chip.p.set(0, 0, 0);
        chip.v.set(aim[0] + (Math.random() - 0.5) * 1.5, aim[1] + (Math.random() - 0.3) * 1.3, aim[2] + (Math.random() - 0.5) * 1.5).multiplyScalar((1 + Math.random()) * size);
      }
      const alive = chip.age >= 0 && chip.age < chip.life;
      if (alive) {
        chip.v.y -= 5 * dt * size;
        chip.p.addScaledVector(chip.v, dt);
        dummy.position.copy(chip.p);
        dummy.lookAt(ahead.copy(chip.p).add(chip.v).applyMatrix4(mesh.current!.matrixWorld));
        const fade = 1 - chip.age / chip.life;
        dummy.scale.set(fade, fade, 0.4 + chip.v.length() / size);
      } else {
        dummy.scale.setScalar(0);
      }
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} position={position} boundingSphere={reach} onBeforeRender={() => { seen.current = true; }}>
      <boxGeometry args={[0.007 * size, 0.007 * size, 0.045 * size]} />
      <meshBasicMaterial color={[2.2, 0.85, 0.22]} toneMapped={false} />
    </instancedMesh>
  );
}
