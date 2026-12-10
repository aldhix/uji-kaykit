import { AnimatedSprite, Container, type Texture } from 'pixi.js';
import { extend } from '@pixi/react';
import { useEffect, useRef, type RefObject } from 'react';
import type { Titik } from '../types/sprite';

extend({ Container, AnimatedSprite });

interface Props {
  frame: Texture[];
  fps: number;
  ulang: boolean;
  jangkar: Titik;
  skala: number;
  /** Cermin kiri-kanan (scale.x = −1). */
  cermin: boolean;
  onSelesai?: () => void;
  /** Wadah yang digeser per frame oleh pemanggil (posisi = titik jangkar/kaki). */
  wadahRef: RefObject<Container | null>;
}

/** Mage: AnimatedSprite dari frame sheet. Berhenti dan dilepas saat unmount. */
export function Karakter({ frame, fps, ulang, jangkar, skala, cermin, onSelesai, wadahRef }: Props) {
  const spriteRef = useRef<AnimatedSprite>(null);
  const selesaiRef = useRef(onSelesai);
  selesaiRef.current = onSelesai;

  useEffect(() => {
    const s = spriteRef.current;
    if (!s) return;
    s.animationSpeed = fps / 60;
    s.loop = ulang;
    s.onComplete = ulang ? undefined : () => selesaiRef.current?.();
    s.gotoAndPlay(0);
    return () => {
      s.onComplete = undefined;
      s.stop();
    };
  }, [frame, fps, ulang]);

  return (
    <pixiContainer ref={wadahRef}>
      <pixiAnimatedSprite
        ref={spriteRef}
        textures={frame}
        anchor={jangkar}
        scale={{ x: cermin ? -skala : skala, y: skala }}
        roundPixels
      />
    </pixiContainer>
  );
}
