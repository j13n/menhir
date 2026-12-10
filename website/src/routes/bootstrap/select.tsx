import LookComponentPage from "../../components/LookComponentPage";
import SelectExample from "../../examples/select/bootstrap/SelectExample";
import usage from "../../examples/select/bootstrap/SelectExample.tsx?highlight";
import css from "../../looks/bootstrap/components/select.module.css?highlight";
import source from "../../looks/bootstrap/components/select.tsx?highlight";

export default function BootstrapSelectPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="select"
      example={SelectExample}
      usage={[{ name: "SelectExample.tsx", code: usage }]}
      files={[
        { name: "select.tsx", code: source },
        { name: "select.module.css", code: css },
      ]}
    />
  );
}
