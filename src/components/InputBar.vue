<script setup>
import { ref, computed, nextTick, watch } from 'vue';
import { Send, Paperclip, Square } from 'lucide-vue-next';
import { useChatStore } from '../stores/chat.js';
import { useStreamingChat } from '../composables/useStreamingChat.js';
import { useSettingsStore } from '../stores/settings.js';

const emit = defineEmits(['open-upload', 'open-settings']);

const chat = useChatStore();
const settings = useSettingsStore();
const { sendUserMessage, stopStreaming } = useStreamingChat();

const input = ref('');
const textareaRef = ref(null);

const canSend = computed(() => input.value.trim().length > 0 && !chat.isStreaming && settings.hasApiKey);

async function handleSend() {
  if (!canSend.value) return;
  const text = input.value;
  input.value = '';
  await nextTick();
  resize();
  await sendUserMessage(text);
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
}

function resize() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 200) + 'px';
}

watch(input, resize);
</script>

<template>
  <div class="border-t border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
    <div v-if="!settings.hasApiKey" class="mb-2 text-xs text-[color:var(--ecobank-orange)] flex items-center gap-2">
      <span>⚠️ Clé API Anthropic requise.</span>
      <button class="underline font-medium" @click="emit('open-settings')">Ouvrir les paramètres</button>
    </div>
    <div class="flex items-end gap-2 max-w-4xl mx-auto">
      <button
        class="p-2.5 rounded-xl border border-[color:var(--ecobank-gray)] dark:border-slate-700 hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800 text-[color:var(--ecobank-text-muted)]"
        title="Joindre un document"
        @click="emit('open-upload')"
      >
        <Paperclip class="w-5 h-5" />
      </button>
      <div class="flex-1 relative">
        <textarea
          ref="textareaRef"
          v-model="input"
          rows="1"
          placeholder="Posez une question sur une procédure ECOBANK…"
          class="w-full resize-none rounded-xl border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 text-[color:var(--ecobank-text)] dark:text-slate-100 px-4 py-2.5 pr-12 focus:outline-none focus:ring-2 focus:ring-[color:var(--ecobank-blue-light)] text-[15px]"
          @keydown="handleKey"
        ></textarea>
      </div>
      <button
        v-if="chat.isStreaming"
        class="p-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white"
        title="Arrêter"
        @click="stopStreaming"
      >
        <Square class="w-5 h-5" />
      </button>
      <button
        v-else
        class="p-2.5 rounded-xl bg-[color:var(--ecobank-blue)] text-white hover:bg-[color:var(--ecobank-blue-light)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        title="Envoyer"
        :disabled="!canSend"
        @click="handleSend"
      >
        <Send class="w-5 h-5" />
      </button>
    </div>
    <p class="text-[11px] text-center text-[color:var(--ecobank-text-muted)] mt-2 max-w-4xl mx-auto">
      Cet assistant est un outil d'aide. En cas de doute, consultez toujours votre supérieur ou le manuel officiel.
    </p>
  </div>
</template>
