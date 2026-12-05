import { Rating } from "@kobalte/core/rating";
import { Repeat } from "solid-js";

export default function RatingDemo() {
  return (
    <Rating class="stack">
      <Rating.Label>Rate this product</Rating.Label>
      <Rating.Control class="row">
        <Repeat count={5}>
          {() => (
            <Rating.Item class="rating-item">
              <Rating.ItemControl>
                {(state) => (state.highlighted() ? "★" : "☆")}
              </Rating.ItemControl>
            </Rating.Item>
          )}
        </Repeat>
      </Rating.Control>
    </Rating>
  );
}
