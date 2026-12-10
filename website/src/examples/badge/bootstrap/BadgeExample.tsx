import { Badge } from "../../../looks/bootstrap/components/badge";
import { Button } from "../../../looks/bootstrap/components/button";
import button from "../../../looks/bootstrap/components/button.module.css";

const unread = 3;

export default function BadgeExample() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "center",
        gap: "0.5rem",
      }}
    >
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="success" pill>
        Paid
      </Badge>
      <Badge variant="danger">Failed</Badge>
      <Button
        variant="outline"
        style={{ position: "relative", "margin-inline-start": "1rem" }}
      >
        <svg
          viewBox="0 0 16 16"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M1.5 3.5h13v9h-13zM1.5 4.5 8 9l6.5-4.5" />
        </svg>
        {/* The count is in the button's name, so the badge itself is hidden
            from a screen reader: it would only repeat the number. */}
        <span class={button.visuallyHidden}>Messages, {unread} unread</span>
        <Badge
          variant="danger"
          pill
          corner
          aria-hidden="true"
          style={{ "font-variant-numeric": "tabular-nums" }}
        >
          {unread}
        </Badge>
      </Button>
    </div>
  );
}
