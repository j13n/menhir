import { Button } from "../../../looks/bootstrap/components/button";

export default function ButtonExample() {
  return (
    <div
      style={{
        display: "flex",
        "flex-wrap": "wrap",
        "align-items": "center",
        gap: "0.5rem",
      }}
    >
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="outline">Archive</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="secondary" size="sm">
        Small
      </Button>
      <Button size="lg">Large</Button>
    </div>
  );
}
