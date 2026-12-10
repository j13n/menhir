import LookComponentPage from "../../components/LookComponentPage";
import SelectExample from "../../examples/select/shadcn/SelectExample";
import usage from "../../examples/select/shadcn/SelectExample.tsx?highlight";
import source from "../../looks/shadcn/components/select.tsx?highlight";

export default function ShadcnSelectPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="select"
      example={SelectExample}
      usage={[{ name: "SelectExample.tsx", code: usage }]}
      files={[{ name: "select.tsx", code: source }]}
    />
  );
}
