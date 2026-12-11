import LookComponentPage from "../../components/LookComponentPage";
import PromptInputExample from "../../examples/prompt-input/bootstrap/PromptInputExample";
import usage from "../../examples/prompt-input/bootstrap/PromptInputExample.tsx?highlight";
import chatCss from "../../examples/prompt-input/bootstrap/chat.module.css?highlight";
import css from "../../looks/bootstrap/components/prompt-input.module.css?highlight";
import source from "../../looks/bootstrap/components/prompt-input.tsx?highlight";

export default function BootstrapPromptInputPage() {
  return (
    <LookComponentPage
      look="bootstrap"
      slug="prompt-input"
      example={PromptInputExample}
      usage={[
        { name: "PromptInputExample.tsx", code: usage },
        { name: "chat.module.css", code: chatCss },
      ]}
      files={[
        { name: "prompt-input.tsx", code: source },
        { name: "prompt-input.module.css", code: css },
      ]}
    />
  );
}
