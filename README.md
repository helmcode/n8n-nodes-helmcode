# n8n-nodes-helmcode

This is an n8n community node. It lets you use [Helmcode](https://helmcode.com) language models in your n8n workflows and AI agents.

Helmcode serves open-weight models on its own infrastructure in the EU (Germany and Finland), behind an OpenAI-compatible API and with no logging of prompts or answers.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-helmcode`.

## Operations

The package adds one node, **Helmcode Chat Model**. It is a chat model sub-node: connect it to the **Model** input of an **AI Agent**, a **Basic LLM Chain** or any other node that takes a language model.

- **Model**: a list loaded from your Helmcode account. It shows the language models your key can call and leaves out the embedding, rerank and speech models, and special builds of a model that is already listed.
- **Options**: Maximum Number of Tokens, Maximum Number of Retries, Reasoning Effort, Sampling Temperature, Timeout and Top P.

Tools connected to the agent reach the model as function calls, which every Helmcode language model supports.

## Credentials

Create an API key in the [Helmcode Dashboard](https://cloud.helmcode.com); you need a Helmcode account with a plan or prepaid credit. In n8n, create a **Helmcode API** credential:

| Field | Value |
|---|---|
| API Key | your key, the one that starts with `sk-` |
| Base URL | leave `https://api.helmcode.com/v1`. Change it only if Helmcode runs a dedicated or on-premise deployment for you with its own URL |

n8n tests the credential with `GET /models`, which uses no tokens.

## Compatibility

Built with `@n8n/ai-node-sdk` and tested against n8n-workflow 3.5. It needs an n8n version that supports community AI nodes built with that SDK.

## Usage

- **Reasoning Effort** sets how much the model thinks before it answers, and reasoning counts toward **Maximum Number of Tokens**. Each model accepts its own values: `glm5.3` and `glm5.3-flash` take low, medium, high and max; `qwen4-35b-a3b` only takes none; the others take none to max. The table is in the [Helmcode docs](https://helmcode.com/docs/models). Leave the option out to use the model's default.
- `glm5.3` is a paid add-on per API key. A key without it gets an error on that model.
- Every workflow that shares a credential draws on the same key's limits: see [Rate limits](https://helmcode.com/docs/rate-limits).
- For embeddings in a vector store, use n8n's **Embeddings OpenAI** node with an OpenAI credential whose Base URL is `https://api.helmcode.com/v1` and the model `qwen3-embedding`. The steps are in [Helmcode's n8n guide](https://helmcode.com/docs/n8n).

The node sends your prompts, tool definitions and tool results to Helmcode, and nothing else: no workflow names or ids. Helmcode's handling of that data is described at <https://helmcode.com/security>.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Helmcode docs](https://helmcode.com/docs)
- [Helmcode models](https://helmcode.com/docs/models)

## Version history

- **0.1.0**: first release. Helmcode Chat Model node and Helmcode API credential.
