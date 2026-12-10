import LookComponentPage from "../../components/LookComponentPage";
import MenuExample from "../../examples/menu/bootstrap/MenuExample";
import usage from "../../examples/menu/bootstrap/MenuExample.tsx?highlight";
import css from "../../looks/bootstrap/components/menu.module.css?highlight";
import source from "../../looks/bootstrap/components/menu.tsx?highlight";

export default function BootstrapMenuPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="menu"
      example={MenuExample}
      usage={[{ name: "MenuExample.tsx", code: usage }]}
      files={[
        { name: "menu.tsx", code: source },
        { name: "menu.module.css", code: css },
      ]}
    />
  );
}
