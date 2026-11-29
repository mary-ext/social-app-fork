import type { ChatContentPart, ChatMessage } from '../chat';

type ImageSource = { type: 'base64'; data: string; media_type: string };

type AnthropicBlock = { type: 'image'; source: ImageSource } | { type: 'text'; text: string };

export type AnthropicMessage = { role: 'assistant' | 'user'; content: AnthropicBlock[] };

/**
 * converts chat messages into Anthropic Messages format, extracting system prompts.
 *
 * @param messages chat messages
 * @returns Anthropic conversation messages and combined system prompt
 */
export const toAnthropicMessages = (
	messages: ChatMessage[],
): { messages: AnthropicMessage[]; system: string | undefined } => {
	const system: string[] = [];
	const conversation: AnthropicMessage[] = [];

	// system prompts are separate from the conversation.
	for (const message of messages) {
		if (message.role === 'system') {
			system.push(message.content);
		} else {
			conversation.push({ role: message.role, content: toBlocks(message.content) });
		}
	}

	return {
		messages: conversation,
		system: system.length > 0 ? system.join('\n\n') : undefined,
	};
};

const toBlocks = (content: ChatContentPart[] | string): AnthropicBlock[] => {
	if (typeof content === 'string') {
		return [{ type: 'text', text: content }];
	}
	return content.map(toBlock);
};

const toBlock = (part: ChatContentPart): AnthropicBlock => {
	switch (part.type) {
		case 'image': {
			return { type: 'image', source: { type: 'base64', data: part.data, media_type: part.mimeType } };
		}
		case 'text': {
			return { type: 'text', text: part.text };
		}
	}
};
