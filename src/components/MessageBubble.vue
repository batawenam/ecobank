<script setup>
import { computed, ref } from 'vue';
import { marked } from 'marked';
import hljs from 'highlight.js';
import { Copy, RefreshCw, ThumbsUp, ThumbsDown, Check, Bot } from 'lucide-vue-next';
import { useChatStore } from '../stores/chat.js';

const props = defineProps({
  message: { type: Object, required: true },
  isLast: { type: Boolean, default: false },
});

const emit = defineEmits(['regenerate']);
const chat = useChatStore();

marked.setOptions({
  breaks: true,
  gfm: true,
  highlight(code, lang) {
    try {
      if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang }).value;
      return hljs.highlightAuto(code).value;
    } catch {
      return code;
    }
  },
});

const renderedHtml = computed(() => {
  if (!props.message.content) return '';
  return marked.parse(props.message.content);
});

const timestamp = computed(() => {
  const d = new Date(props.message.createdAt || Date.now());
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
});

const copied = ref(false);
async function copyContent() {
  try {
    await navigator.clipboard.writeText(props.message.content || '');
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    /* ignore */
  }
}

function rate(value) {
  chat.rateMessage(props.message.id, value);
}

const isUser = computed(() => props.message.role === 'user');
const isTyping = computed(() => props.message.role === 'assistant' && !props.message.content && chat.isStreaming);
</script>

<template>
  <div class="flex w-full mb-4 animate-enter" :class="isUser ? 'justify-end' : 'justify-start'">
    <div v-if="!isUser" class="flex-shrink-0 mr-3">
      <div class="w-9 h-9 rounded-full bg-[color:var(--ecobank-blue)] flex items-center justify-center shadow-sm">
        <Bot class="w-5 h-5 text-white" />
      </div>
    </div>

    <div class="group max-w-[82%] md:max-w-[70%]">
      <div
        class="rounded-2xl px-4 py-3 shadow-sm"
        :class="isUser
          ? 'bg-[color:var(--ecobank-blue)] text-white rounded-tr-sm'
          : 'bg-white dark:bg-slate-800 text-[color:var(--ecobank-text)] dark:text-slate-100 border border-[color:var(--ecobank-gray)] dark:border-slate-700 rounded-tl-sm'"
      >
        <div v-if="isTyping" class="py-1">
          <span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>
        </div>
        <div
          v-else-if="isUser"
          class="whitespace-pre-wrap text-[15px] leading-relaxed"
        >{{ message.content }}</div>
        <div
          v-else
          class="markdown-body text-[15px]"
          v-html="renderedHtml"
        ></div>
      </div>

      <div
        class="mt-1.5 flex items-center gap-2 text-xs text-[color:var(--ecobank-text-muted)]"
        :class="isUser ? 'justify-end' : 'justify-start'"
      >
        <span>{{ timestamp }}</span>
        <div v-if="!isUser && message.content" class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            class="p-1 rounded hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
            title="Copier"
            @click="copyContent"
          >
            <Check v-if="copied" class="w-3.5 h-3.5 text-[color:var(--ecobank-green)]" />
            <Copy v-else class="w-3.5 h-3.5" />
          </button>
          <button
            v-if="isLast"
            class="p-1 rounded hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
            title="Régénérer"
            :disabled="chat.isStreaming"
            @click="emit('regenerate')"
          >
            <RefreshCw class="w-3.5 h-3.5" />
          </button>
          <button
            class="p-1 rounded hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
            :class="message.rating === 'up' ? 'text-[color:var(--ecobank-green)]' : ''"
            title="Utile"
            @click="rate('up')"
          >
            <ThumbsUp class="w-3.5 h-3.5" />
          </button>
          <button
            class="p-1 rounded hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
            :class="message.rating === 'down' ? 'text-red-500' : ''"
            title="Pas utile"
            @click="rate('down')"
          >
            <ThumbsDown class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
