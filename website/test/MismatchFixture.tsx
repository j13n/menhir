import { isServer } from "@solidjs/web";

/** Renders a different element on the server than on the client. */
export default function MismatchFixture() {
  return <>{isServer ? <p>Rendered</p> : <div>Rendered</div>}</>;
}
