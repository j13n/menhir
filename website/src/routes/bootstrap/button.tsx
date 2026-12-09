import LookComponentPage from "../../components/LookComponentPage";
import ButtonExample from "../../examples/button/bootstrap/ButtonExample";
import usage from "../../examples/button/bootstrap/ButtonExample.tsx?highlight";
import css from "../../looks/bootstrap/components/button.module.css?highlight";
import source from "../../looks/bootstrap/components/button.tsx?highlight";

export default function BootstrapButtonPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="button"
      example={ButtonExample}
      usage={[{ name: "ButtonExample.tsx", code: usage }]}
      files={[
        { name: "button.tsx", code: source },
        { name: "button.module.css", code: css },
      ]}
    />
  );
}
