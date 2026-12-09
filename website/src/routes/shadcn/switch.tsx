import LookComponentPage from "../../components/LookComponentPage";
import SwitchExample from "../../examples/switch/shadcn/SwitchExample";
import usage from "../../examples/switch/shadcn/SwitchExample.tsx?highlight";
import source from "../../looks/shadcn/components/switch.tsx?highlight";

export default function ShadcnSwitchPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="switch"
      example={SwitchExample}
      usage={[{ name: "SwitchExample.tsx", code: usage }]}
      files={[{ name: "switch.tsx", code: source }]}
    />
  );
}
