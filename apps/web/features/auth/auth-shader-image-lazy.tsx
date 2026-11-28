"use client";

import dynamic from "next/dynamic";

export const LazyAuthShaderImage = dynamic(
  async () => {
    const mod = await import("./auth-shader-image");

    return mod.AuthShaderImage;
  },
  {
    loading: () => <div className="bg-muted h-full w-full animate-pulse" />,
    ssr: false,
  }
);
