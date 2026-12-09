import LookComponentPage from "../../components/LookComponentPage";
import ButtonExample from "../../examples/button/shadcn/ButtonExample";
import usage from "../../examples/button/shadcn/ButtonExample.tsx?highlight";
import source from "../../looks/shadcn/components/button.tsx?highlight";

export default function ShadcnButtonPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="button"
      example={ButtonExample}
      usage={[{ name: "ButtonExample.tsx", code: usage }]}
      files={[{ name: "button.tsx", code: source }]}
    />
  );
}
