import LookComponentPage from "../../components/LookComponentPage";
import TabsExample from "../../examples/tabs/shadcn/TabsExample";
import usage from "../../examples/tabs/shadcn/TabsExample.tsx?highlight";
import source from "../../looks/shadcn/components/tabs.tsx?highlight";

export default function ShadcnTabsPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="tabs"
      example={TabsExample}
      usage={[{ name: "TabsExample.tsx", code: usage }]}
      files={[{ name: "tabs.tsx", code: source }]}
    />
  );
}
