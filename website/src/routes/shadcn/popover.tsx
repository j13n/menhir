import LookComponentPage from "../../components/LookComponentPage";
import PopoverExample from "../../examples/popover/shadcn/PopoverExample";
import usage from "../../examples/popover/shadcn/PopoverExample.tsx?highlight";
import source from "../../looks/shadcn/components/popover.tsx?highlight";

export default function ShadcnPopoverPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="popover"
      example={PopoverExample}
      usage={[{ name: "PopoverExample.tsx", code: usage }]}
      files={[{ name: "popover.tsx", code: source }]}
    />
  );
}
