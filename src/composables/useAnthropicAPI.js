import Anthropic from '@anthropic-ai/sdk';
import { useSettingsStore } from '../stores/settings.js';

export const ANTHROPIC_MODEL = 'claude-sonnet-4-5';
// Note : la spec mentionnait "claude-sonnet-4-20250514" (modèle daté retiré).
// Alias "claude-sonnet-4-5" = Sonnet 4.5, alias stable recommandé.
export const MAX_TOKENS = 2048;

let cachedClient = null;
let cachedKey = null;

export function getAnthropicClient() {
  const settings = useSettingsStore();
  const key = settings.effectiveApiKey;
  if (!key) throw new Error("Clé API Anthropic manquante. Ouvrez les Paramètres pour en définir une.");
  if (cachedClient && cachedKey === key) return cachedClient;
  cachedClient = new Anthropic({
    apiKey: key,
    dangerouslyAllowBrowser: true,
  });
  cachedKey = key;
  return cachedClient;
}

export async function pingApi() {
  try {
    const client = getAnthropicClient();
    await client.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 1,
      messages: [{ role: 'user', content: 'ping' }],
    });
    return true;
  } catch {
    return false;
  }
}

export function useAnthropicAPI() {
  return {
    getAnthropicClient,
    pingApi,
    ANTHROPIC_MODEL,
    MAX_TOKENS,
  };
}
