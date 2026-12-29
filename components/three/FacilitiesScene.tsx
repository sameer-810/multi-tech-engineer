'use client';

import { Grinder, Lathe, Vmc } from './machines';
import { ArmCmm, CncLathe, M1tr, Planer, Supplies, VerticalMill } from './more-machines';
import type { SceneProps } from './Stage';
import WorkshopScene from './WorkshopScene';

/** Same order as `machines` in data/pages.ts. */
const ALL = [Vmc, CncLathe, Lathe, M1tr, VerticalMill, Grinder, Planer, Supplies, ArmCmm] as const;

export default function FacilitiesScene(props: SceneProps) {
  return <WorkshopScene {...props} list={ALL} />;
}
