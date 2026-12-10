import { AnimatedSprite, type Texture } from 'pixi.js';
import { extend } from '@pixi/react';
import { useEffect, useRef } from 'react';
import type { Titik } from '../types/sprite';

extend({ AnimatedSprite });

interface Props {
  frame: Texture[];
  fps: number;
  jangkar: Titik;
  skala: number;
  /** Posisi jangkar (px dunia) dan lapisan. */
  x: number;
  y: number;
  zIndex: number;
}

/** Mage: AnimatedSprite berulang dari frame sheet. Berhenti saat dilepas. */
export function Karakter({ frame, fps, jangkar, skala, x, y, zIndex }: Props) {
  const spriteRef = useRef<AnimatedSprite>(null);

  useEffect(() => {
    const s = spriteRef.current;
    if (!s) return;
    s.animationSpeed = fps / 60;
    s.loop = true;
    s.gotoAndPlay(0);
    return () => s.stop();
  }, [frame, fps]);

  return <pixiAnimatedSprite ref={spriteRef} textures={frame} anchor={jangkar} x={x} y={y} zIndex={zIndex} scale={skala} roundPixels />;
}
