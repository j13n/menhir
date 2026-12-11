import LookComponentPage from "../../components/LookComponentPage";
import PromptInputExample from "../../examples/prompt-input/shadcn/PromptInputExample";
import usage from "../../examples/prompt-input/shadcn/PromptInputExample.tsx?highlight";
import source from "../../looks/shadcn/components/prompt-input.tsx?highlight";

export default function ShadcnPromptInputPage() {
  return (
    <LookComponentPage
      look="shadcn"
      slug="prompt-input"
      example={PromptInputExample}
      usage={[{ name: "PromptInputExample.tsx", code: usage }]}
      files={[{ name: "prompt-input.tsx", code: source }]}
    />
  );
}
