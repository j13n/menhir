import LookComponentPage from "../../components/LookComponentPage";
import PopoverExample from "../../examples/popover/bootstrap/PopoverExample";
import usage from "../../examples/popover/bootstrap/PopoverExample.tsx?highlight";
import css from "../../looks/bootstrap/components/popover.module.css?highlight";
import source from "../../looks/bootstrap/components/popover.tsx?highlight";

export default function BootstrapPopoverPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="popover"
      example={PopoverExample}
      usage={[{ name: "PopoverExample.tsx", code: usage }]}
      files={[
        { name: "popover.tsx", code: source },
        { name: "popover.module.css", code: css },
      ]}
    />
  );
}
