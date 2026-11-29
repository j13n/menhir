import { Slider } from "menhir/slider";

export default function SliderExample() {
  return (
    <Slider.Root
      id="year"
      name="year"
      defaultValue={1969}
      min={1900}
      max={2025}
      format={{ useGrouping: false }}
      class="grid w-64 grid-cols-[1fr_auto] items-center gap-3 select-none data-disabled:opacity-50"
    >
      <label for="year" class="text-sm leading-none font-medium">
        Year
      </label>
      <Slider.Value class="text-sm text-muted-foreground tabular-nums" />
      <Slider.Track class="relative col-span-full h-4 w-full data-disabled:pointer-events-none">
        <div class="absolute inset-x-0 top-[calc(50%-0.1875rem)] h-1.5 overflow-hidden rounded-full bg-muted">
          <div class="h-full w-(--slider) bg-primary" />
        </div>
        <Slider.Thumb class="absolute start-[calc(var(--slider)-0.5rem)] top-0 size-4 rounded-full border border-primary bg-background shadow-sm ring-ring/50 transition-[color,box-shadow] hover:ring-4 has-focus-visible:ring-4 motion-reduce:transition-none" />
      </Slider.Track>
    </Slider.Root>
  );
}
