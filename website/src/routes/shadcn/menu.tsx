import LookComponentPage from "../../components/LookComponentPage";
import MenuExample from "../../examples/menu/shadcn/MenuExample";
import usage from "../../examples/menu/shadcn/MenuExample.tsx?highlight";
import source from "../../looks/shadcn/components/menu.tsx?highlight";

export default function ShadcnMenuPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="menu"
      example={MenuExample}
      usage={[{ name: "MenuExample.tsx", code: usage }]}
      files={[{ name: "menu.tsx", code: source }]}
    />
  );
}
