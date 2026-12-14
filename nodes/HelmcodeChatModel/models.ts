/**
 * Helmcode's `/models` lists every model a key can call: language models, and also
 * embedding, rerank and speech models, which cannot chat. A chat model node only
 * offers the language models.
 */
const NOT_CHAT = /embed|rerank|whisper|kokoro|tts|speech|image/i;

export function isChatModelId(id: string): boolean {
	return id.length > 0 && !NOT_CHAT.test(id) && !id.endsWith('-test');
}

export function chatModelIds(payload: unknown): string[] {
	const data = (payload as { data?: Array<{ id?: unknown }> } | undefined)?.data;
	if (!Array.isArray(data)) return [];
	return data
		.map((model) => (typeof model?.id === 'string' ? model.id : ''))
		.filter(isChatModelId)
		.sort((a, b) => a.localeCompare(b));
}

export type HelmcodeOptions = {
	temperature?: number;
	topP?: number;
	maxTokens?: number;
	reasoningEffort?: string;
	timeout?: number;
	maxRetries?: number;
};

/** The request settings for `supplyModel`, without the credentials. */
export function modelSettings(options: HelmcodeOptions) {
	const additionalParams: Record<string, unknown> = {};
	if (options.reasoningEffort) additionalParams.reasoning_effort = options.reasoningEffort;

	return {
		// Helmcode is used through Chat Completions.
		useResponsesApi: false,
		temperature: options.temperature,
		topP: options.topP,
		maxTokens: options.maxTokens && options.maxTokens > 0 ? options.maxTokens : undefined,
		timeout: options.timeout,
		maxRetries: options.maxRetries ?? 2,
		additionalParams: Object.keys(additionalParams).length > 0 ? additionalParams : undefined,
	};
}
