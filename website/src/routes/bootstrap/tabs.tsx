import LookComponentPage from "../../components/LookComponentPage";
import TabsExample from "../../examples/tabs/bootstrap/TabsExample";
import usage from "../../examples/tabs/bootstrap/TabsExample.tsx?highlight";
import css from "../../looks/bootstrap/components/tabs.module.css?highlight";
import source from "../../looks/bootstrap/components/tabs.tsx?highlight";

export default function BootstrapTabsPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="tabs"
      example={TabsExample}
      usage={[{ name: "TabsExample.tsx", code: usage }]}
      files={[
        { name: "tabs.tsx", code: source },
        { name: "tabs.module.css", code: css },
      ]}
    />
  );
}
