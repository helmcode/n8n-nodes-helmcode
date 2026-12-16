# Testing the node

Run this before every release.

## Automated

```bash
npm ci
npm run lint          # n8n's linter, with the rules for verified nodes
npm run build
npm test              # offline
HELMCODE_API_KEY=... npm run test:live   # about five small calls to the Helmcode API
```

`test:live` builds the model the way the node does, through n8n's own `supplyModel`, and checks a plain answer, a streamed answer with token usage, a tool call and a wrong key.

## In n8n

`npm run dev` starts a local n8n with the node loaded, at http://localhost:5678. It needs macOS or Linux, or Windows with the C++ build tools, because n8n compiles a native module.

| # | Step | Expected |
|---|---|---|
| 1 | Create a **Helmcode API** credential with a wrong key and test it | The test fails |
| 2 | Put a valid key and test it | "Connection tested successfully" |
| 3 | New workflow: **Chat Trigger** > **AI Agent**; add **Helmcode Chat Model** as its model | The node shows the Helmcode logo |
| 4 | Open the **Model** list | Only language models. No `qwen3-embedding`, `rerank`, `whisper` or `kokoro` |
| 5 | Pick `glm5.3-flash` and chat | A streamed answer |
| 6 | Add a tool to the agent (for example **Calculator**) and ask for a sum | The tool runs and the answer uses its result |
| 7 | Add the option **Reasoning Effort** = None with `qwen3.6` | An answer, faster |
| 8 | Use the node in a **Basic LLM Chain** with a structured output parser | Parsed output |
| 9 | Pick `glm5.3` with a key that does not have the add-on | The notification shows n8n's generic text for a 402, "Payment required - perhaps check your payment details?". Open the **Helmcode Chat Model** node in the execution: its output shows Helmcode's own message, which names the add-on and where to enable it |
| 10 | Check the execution log of the model node | Token usage is shown |

After the package is on npm, also run n8n's scanner, which the verification asks for:

```bash
npx @n8n/scan-community-package @helmcode/n8n-nodes-helmcode
```
