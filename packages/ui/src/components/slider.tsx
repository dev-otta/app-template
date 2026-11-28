"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "cn";
import { type ComponentProps, type ReactNode, useId, useState } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

function SliderValueThumb({
  dragging,
  valueLabel,
  ...props
}: ComponentProps<"div"> & { dragging: boolean; valueLabel: ReactNode }) {
  const triggerId = useId();
  const [open, setOpen] = useState(false);

  return (
    <Tooltip
      open={dragging || open}
      onOpenChange={setOpen}
      triggerId={triggerId}
      disableHoverablePopup
    >
      <TooltipTrigger
        id={triggerId}
        render={<div {...props} />}
        closeOnClick={false}
        delay={0}
      />
      <TooltipContent side="top" sideOffset={8}>
        <span className="tabular-nums">{valueLabel}</span>
      </TooltipContent>
    </Tooltip>
  );
}

function Slider({
  className,
  valueLabel,
  "aria-label": ariaLabel,
  "aria-valuetext": ariaValueText,
  ...props
}: SliderPrimitive.Root.Props<number> & { valueLabel?: ReactNode }) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        "relative flex w-full items-center select-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Control className="relative flex h-6 w-full touch-none items-center">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="bg-muted relative h-1 w-full overflow-hidden rounded-full"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary absolute h-full rounded-full"
          />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          aria-label={ariaLabel}
          aria-valuetext={ariaValueText}
          className="border-primary bg-background ring-ring/50 block size-3 shrink-0 rounded-full border shadow-sm transition-shadow outline-none hover:ring-4 focus-visible:ring-4 data-disabled:pointer-events-none"
          render={
            valueLabel === undefined
              ? undefined
              : (thumbProps, state) => (
                  <SliderValueThumb
                    {...thumbProps}
                    dragging={state.dragging}
                    valueLabel={valueLabel}
                  />
                )
          }
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
