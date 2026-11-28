import { cn } from "@workspace/ui/lib/utils";
import Link from "next/link";

import { APP_NAME } from "@/lib/app-config";

import { LazyAuthShaderImage } from "./auth-shader-image-lazy";

type ImageSide = "left" | "right";

export const AuthShell = ({
  children,
  image,
  imageAlt = "",
  imageSide = "left",
  className,
}: {
  children: React.ReactNode;
  image: string;
  imageAlt?: string;
  imageSide?: ImageSide;
  className?: string;
}) => (
  <div className="grid min-h-svh lg:grid-cols-2">
    <div
      className={cn(
        "bg-muted relative hidden lg:block",
        imageSide === "left" ? "lg:order-first" : "lg:order-last"
      )}
    >
      <LazyAuthShaderImage src={image} alt={imageAlt} />
    </div>
    <div className="flex flex-col gap-4 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          {/* oxlint-disable-next-line nextjs/no-img-element -- SAFETY: tiny static SVG logo; next/image adds nothing for SVGs and blocks them by default. */}
          <img src="/devotta-logo.svg" alt="Devotta" className="h-8 w-auto" />
          <span>{APP_NAME}</span>
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className={cn("flex w-full max-w-sm flex-col gap-6", className)}>
          {children}
        </div>
      </div>
    </div>
  </div>
);
