import { useChatStore } from '../stores/chat.js';
import { useDocumentsStore } from '../stores/documents.js';
import { useSettingsStore } from '../stores/settings.js';
import { getAnthropicClient, ANTHROPIC_MODEL, MAX_TOKENS } from './useAnthropicAPI.js';
import { buildSystemPrompt } from '../utils/promptBuilder.js';

export function useStreamingChat() {
  const chat = useChatStore();
  const docs = useDocumentsStore();
  const settings = useSettingsStore();

  let abortController = null;

  async function sendUserMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed || chat.isStreaming) return;

    chat.ensureCurrent();
    chat.addMessage('user', trimmed);
    const assistantMsg = chat.addMessage('assistant', '');
    await streamResponse(assistantMsg.id);
  }

  async function regenerateLastAssistant() {
    const messages = chat.currentMessages;
    if (!messages.length || chat.isStreaming) return;
    const lastAssistantIdx = [...messages].reverse().findIndex(m => m.role === 'assistant');
    if (lastAssistantIdx === -1) return;
    const realIdx = messages.length - 1 - lastAssistantIdx;
    const target = messages[realIdx];
    chat.setMessageContent(target.id, '');
    await streamResponse(target.id);
  }

  async function streamResponse(assistantMessageId) {
    chat.streamError = null;
    chat.isStreaming = true;
    abortController = new AbortController();

    try {
      const client = getAnthropicClient();
      const system = buildSystemPrompt(docs.activeDocuments, {
        name: settings.userName,
        department: settings.department,
      });

      const contextMessages = chat.getContextMessages().filter(m => m.content !== '' || m.role === 'user');
      const trimmed = [];
      for (let i = 0; i < contextMessages.length; i++) {
        const m = contextMessages[i];
        if (m.role === 'assistant' && !m.content) continue;
        trimmed.push(m);
      }

      const stream = client.messages.stream({
        model: ANTHROPIC_MODEL,
        max_tokens: MAX_TOKENS,
        system,
        messages: trimmed,
      }, { signal: abortController.signal });

      stream.on('text', (delta) => {
        chat.appendToMessage(assistantMessageId, delta);
      });

      const final = await stream.finalMessage();

      if (final?.usage) {
        const total = (final.usage.input_tokens || 0) + (final.usage.output_tokens || 0);
        settings.addTokens(total);
      }
    } catch (err) {
      const message = err?.message || 'Erreur inconnue durant la requête API.';
      chat.streamError = message;
      chat.appendToMessage(assistantMessageId, `\n\n⚠️ ${message}`);
    } finally {
      chat.isStreaming = false;
      abortController = null;
    }
  }

  function stopStreaming() {
    if (abortController) abortController.abort();
  }

  return {
    sendUserMessage,
    regenerateLastAssistant,
    stopStreaming,
  };
}
