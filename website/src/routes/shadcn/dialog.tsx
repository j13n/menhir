import LookComponentPage from "../../components/LookComponentPage";
import DialogExample from "../../examples/dialog/shadcn/DialogExample";
import usage from "../../examples/dialog/shadcn/DialogExample.tsx?highlight";
import source from "../../looks/shadcn/components/dialog.tsx?highlight";

export default function ShadcnDialogPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="dialog"
      example={DialogExample}
      usage={[{ name: "DialogExample.tsx", code: usage }]}
      files={[{ name: "dialog.tsx", code: source }]}
    />
  );
}
