import LookComponentPage from "../../components/LookComponentPage";
import DialogExample from "../../examples/dialog/bootstrap/DialogExample";
import usage from "../../examples/dialog/bootstrap/DialogExample.tsx?highlight";
import nameFieldCss from "../../examples/dialog/bootstrap/name-field.module.css?highlight";
import css from "../../looks/bootstrap/components/dialog.module.css?highlight";
import source from "../../looks/bootstrap/components/dialog.tsx?highlight";

export default function BootstrapDialogPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="dialog"
      example={DialogExample}
      usage={[
        { name: "DialogExample.tsx", code: usage },
        { name: "name-field.module.css", code: nameFieldCss },
      ]}
      files={[
        { name: "dialog.tsx", code: source },
        { name: "dialog.module.css", code: css },
      ]}
    />
  );
}
