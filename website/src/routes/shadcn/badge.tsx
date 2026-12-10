import LookComponentPage from "../../components/LookComponentPage";
import BadgeExample from "../../examples/badge/shadcn/BadgeExample";
import usage from "../../examples/badge/shadcn/BadgeExample.tsx?highlight";
import source from "../../looks/shadcn/components/badge.tsx?highlight";

export default function ShadcnBadgePage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="badge"
      example={BadgeExample}
      usage={[{ name: "BadgeExample.tsx", code: usage }]}
      files={[{ name: "badge.tsx", code: source }]}
    />
  );
}
