import LookComponentPage from "../../components/LookComponentPage";
import FieldExample from "../../examples/field/shadcn/FieldExample";
import usage from "../../examples/field/shadcn/FieldExample.tsx?highlight";
import source from "../../looks/shadcn/components/field.tsx?highlight";

export default function ShadcnFieldPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="field"
      example={FieldExample}
      usage={[{ name: "FieldExample.tsx", code: usage }]}
      files={[{ name: "field.tsx", code: source }]}
    />
  );
}
