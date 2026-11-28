"use client";

import { HalftoneDots } from "@paper-design/shaders-react";

const IMAGE_OFFSET_X = 0.125;

export const AuthShaderImage = ({ src, alt }: { src: string; alt: string }) => (
  <HalftoneDots
    aria-label={alt}
    image={src}
    width="100%"
    height="100%"
    fit="cover"
    offsetX={IMAGE_OFFSET_X}
    colorFront="#0b1220"
    colorBack="#ffffff"
    originalColors
    type="classic"
    grid="square"
    size={0.012}
    radius={1}
    contrast={0.5}
    inverted={false}
    grainMixer={0}
    grainOverlay={0.06}
    grainSize={0.5}
  />
);
