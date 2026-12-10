import { Badge } from "../../../looks/shadcn/components/badge";

export default function BadgeExample() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="outline">Beta</Badge>
    </div>
  );
}
