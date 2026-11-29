import { Slider } from "menhir/slider";

import styles from "./slider.module.css";

export default function SliderExample() {
  return (
    <Slider.Root
      id="year"
      name="year"
      defaultValue={1969}
      min={1900}
      max={2025}
      format={{ useGrouping: false }}
      class={styles.slider}
    >
      <label for="year">Year</label>
      <Slider.Value class={styles.value} />
      <Slider.Track class={styles.track}>
        <div class={styles.rail}>
          <div class={styles.indicator} />
        </div>
        <Slider.Thumb class={styles.thumb} />
      </Slider.Track>
    </Slider.Root>
  );
}
