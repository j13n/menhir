import LookComponentPage from "../../components/LookComponentPage";
import FieldExample from "../../examples/field/bootstrap/FieldExample";
import usage from "../../examples/field/bootstrap/FieldExample.tsx?highlight";
import css from "../../looks/bootstrap/components/field.module.css?highlight";
import source from "../../looks/bootstrap/components/field.tsx?highlight";

export default function BootstrapFieldPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="field"
      example={FieldExample}
      usage={[{ name: "FieldExample.tsx", code: usage }]}
      files={[
        { name: "field.tsx", code: source },
        { name: "field.module.css", code: css },
      ]}
    />
  );
}
