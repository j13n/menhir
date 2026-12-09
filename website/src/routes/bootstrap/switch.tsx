import LookComponentPage from "../../components/LookComponentPage";
import SwitchExample from "../../examples/switch/bootstrap/SwitchExample";
import usage from "../../examples/switch/bootstrap/SwitchExample.tsx?highlight";
import css from "../../looks/bootstrap/components/switch.module.css?highlight";
import source from "../../looks/bootstrap/components/switch.tsx?highlight";

export default function BootstrapSwitchPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="switch"
      example={SwitchExample}
      usage={[{ name: "SwitchExample.tsx", code: usage }]}
      files={[
        { name: "switch.tsx", code: source },
        { name: "switch.module.css", code: css },
      ]}
    />
  );
}
