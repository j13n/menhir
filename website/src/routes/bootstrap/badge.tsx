import LookComponentPage from "../../components/LookComponentPage";
import BadgeExample from "../../examples/badge/bootstrap/BadgeExample";
import usage from "../../examples/badge/bootstrap/BadgeExample.tsx?highlight";
import css from "../../looks/bootstrap/components/badge.module.css?highlight";
import source from "../../looks/bootstrap/components/badge.tsx?highlight";

export default function BootstrapBadgePage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="badge"
      example={BadgeExample}
      usage={[{ name: "BadgeExample.tsx", code: usage }]}
      files={[
        { name: "badge.tsx", code: source },
        { name: "badge.module.css", code: css },
      ]}
    />
  );
}
