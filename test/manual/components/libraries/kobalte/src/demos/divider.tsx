import { Divider } from "@kobalte/core/divider";

export default function DividerDemo() {
  return (
    <>
      <p>Above the divider.</p>
      <Divider class="divider" />
      <p>Below the divider.</p>

      <h2>With content</h2>
      <button>Sign in with a passkey</button>
      <Divider class="divider">or</Divider>
      <button>Sign in with a password</button>

      <h2>Vertical</h2>
      <div class="row">
        <a href="#">Home</a>
        <Divider class="divider" orientation="vertical" />
        <a href="#">About</a>
      </div>
    </>
  );
}
