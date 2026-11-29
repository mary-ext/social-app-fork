import { env } from 'cloudflare:workers';

import { UpstreamFailureError } from '@atcute/xrpc-server';

import { mapDefined } from '@mary-ext/array-fns';

import type { CompleteChat } from '../src/lib/ai/chat';
import { type AnthropicMessage, toAnthropicMessages } from '../src/lib/ai/wire/anthropic-messages';

type AnthropicContentBlock = { type: string; text?: string };

declare global {
	interface AiModels {
		'anthropic/claude-haiku-5.5': {
			inputs: {
				max_tokens: number;
				messages: AnthropicMessage[];
				system?: string;
				output_config?: {
					effort?: 'high' | 'low' | 'max' | 'medium' | 'xhigh';
					format: {
						type: 'json_schema';
						schema: Record<string, unknown>;
					};
				};
			};
			postProcessedOutputs: {
				id: string;
				type: 'message';
				role: 'assistant';
				content: AnthropicContentBlock[];
				model: string;
				stop_reason: string | null;
			};
		};
	}
}

const MODEL = 'anthropic/claude-haiku-5.5';
const GATEWAY_ID = 'social-app-fork';

/**
 * creates a Workers AI chat transport routed through AI Gateway.
 *
 * @param feature feature name for errors
 * @returns the chat transport
 */
export const createWorkersAiCompletion = (feature: 'description' | 'translation'): CompleteChat => {
	return async ({ maxTokens, messages, responseSchema }) => {
		const { messages: conversation, system } = toAnthropicMessages(messages);

		let result: AiModels[typeof MODEL]['postProcessedOutputs'];

		try {
			result = await env.AI.run(
				MODEL,
				{
					max_tokens: maxTokens,
					messages: conversation,
					system: system,
					output_config: {
						effort: 'low',
						format: {
							type: 'json_schema',
							schema: responseSchema.schema,
						},
					},
				},
				{
					gateway: { id: GATEWAY_ID },
				},
			);
		} catch (error: unknown) {
			// keep upstream error pages out of the response body.
			console.error(`${feature} model call failed:`, error);

			throw new UpstreamFailureError({
				error: 'ModelUnavailable',
				message: `the ${feature} model could not be reached`,
			});
		}

		return mapDefined(result.content, (block) => (block.type === 'text' ? block.text : undefined)).join('');
	};
};
