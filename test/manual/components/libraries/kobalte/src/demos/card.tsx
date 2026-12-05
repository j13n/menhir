import { Card } from "@kobalte/core/card";

// Card's parts carry no layout; the page's classes lay it out.
export default function CardDemo() {
  return (
    <Card class="card stack">
      <Card.Header class="row card-header">
        <div class="stack">
          <Card.Title>Order 1042</Card.Title>
          <Card.Description class="hint">Shipped on Monday.</Card.Description>
        </div>
        <Card.HeaderAction>
          <button>Track</button>
        </Card.HeaderAction>
      </Card.Header>
      <Card.Content>Two items, arriving on Thursday.</Card.Content>
      <Card.Footer class="row">
        <button>View order</button>
      </Card.Footer>
    </Card>
  );
}
