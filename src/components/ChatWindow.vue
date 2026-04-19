<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import { Menu, Download, Share2, FileDown, Wifi, WifiOff } from 'lucide-vue-next';
import jsPDF from 'jspdf';
import MessageBubble from './MessageBubble.vue';
import InputBar from './InputBar.vue';
import QuickActions from './QuickActions.vue';
import WelcomeScreen from './WelcomeScreen.vue';
import { useChatStore } from '../stores/chat.js';
import { useSettingsStore } from '../stores/settings.js';
import { useStreamingChat } from '../composables/useStreamingChat.js';
import { pingApi } from '../composables/useAnthropicAPI.js';

const emit = defineEmits(['toggle-sidebar', 'open-upload', 'open-settings']);

const chat = useChatStore();
const settings = useSettingsStore();
const { regenerateLastAssistant } = useStreamingChat();

const messagesEl = ref(null);
const showExport = ref(false);
const online = ref(true);

const hasMessages = computed(() => chat.currentMessages.length > 0);
const title = computed(() => chat.currentConversation?.title || 'ECOBANK Assistant');

async function scrollToBottom() {
  await nextTick();
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
  }
}

watch(() => chat.currentMessages.length, scrollToBottom);
watch(() => chat.currentId, scrollToBottom);
watch(() => chat.currentMessages.map(m => m.content).join('|'), scrollToBottom);

onMounted(async () => {
  scrollToBottom();
  maybeImportShared();
  if (settings.hasApiKey) {
    online.value = await pingApi();
  }
});

function maybeImportShared() {
  try {
    const params = new URLSearchParams(location.search);
    const c = params.get('c');
    if (!c) return;
    const payload = JSON.parse(atob(decodeURIComponent(c)));
    chat.importFromShared(payload);
    history.replaceState({}, '', location.pathname);
  } catch {
    /* ignore */
  }
}

function exportTxt() {
  const conv = chat.currentConversation;
  if (!conv) return;
  const lines = [`ECOBANK Assistant — ${conv.title}`, '', new Date(conv.createdAt).toLocaleString('fr-FR'), '---', ''];
  conv.messages.forEach(m => {
    lines.push(`[${m.role === 'user' ? 'Employé' : 'Assistant'}]`);
    lines.push(m.content || '');
    lines.push('');
  });
  downloadBlob(lines.join('\n'), `${conv.title}.txt`, 'text/plain;charset=utf-8');
  showExport.value = false;
}

function exportPdf() {
  const conv = chat.currentConversation;
  if (!conv) return;
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  pdf.setFillColor(0, 48, 135);
  pdf.rect(0, 0, pageWidth, 60, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text('ECOBANK Sénégal — Assistant', margin, 38);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(new Date(conv.createdAt).toLocaleString('fr-FR'), pageWidth - margin, 38, { align: 'right' });

  y = 90;
  pdf.setTextColor(26, 43, 74);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(conv.title, margin, y);
  y += 24;

  pdf.setFontSize(11);
  conv.messages.forEach(m => {
    const speaker = m.role === 'user' ? 'Employé' : 'Assistant ECOBANK';
    if (y > pageHeight - margin) { pdf.addPage(); y = margin; }
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 48, 135);
    pdf.text(speaker, margin, y);
    y += 16;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(26, 43, 74);
    const lines = pdf.splitTextToSize(m.content || '', maxWidth);
    for (const line of lines) {
      if (y > pageHeight - margin) { pdf.addPage(); y = margin; }
      pdf.text(line, margin, y);
      y += 14;
    }
    y += 10;
  });

  pdf.save(`${conv.title}.pdf`);
  showExport.value = false;
}

async function copyShareLink() {
  const conv = chat.currentConversation;
  if (!conv) return;
  const payload = { title: conv.title, messages: conv.messages.map(({ role, content }) => ({ role, content })) };
  const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(payload)))));
  const url = `${location.origin}${location.pathname}?c=${encoded}`;
  try {
    await navigator.clipboard.writeText(url);
    alert('Lien de partage copié dans le presse-papiers.');
  } catch {
    prompt('Copiez ce lien :', url);
  }
  showExport.value = false;
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <section class="flex-1 flex flex-col h-full bg-[color:var(--ecobank-gray-light)] dark:bg-slate-950 min-w-0">
    <header class="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-900 border-b border-[color:var(--ecobank-gray)] dark:border-slate-700">
      <button
        class="md:hidden p-2 rounded-lg hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
        @click="emit('toggle-sidebar')"
      >
        <Menu class="w-5 h-5" />
      </button>
      <div class="flex-1 min-w-0">
        <h1 class="font-semibold text-[color:var(--ecobank-text)] dark:text-slate-100 truncate">{{ title }}</h1>
        <div class="flex items-center gap-2 text-xs text-[color:var(--ecobank-text-muted)]">
          <span class="flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full" :class="online && settings.hasApiKey ? 'bg-[color:var(--ecobank-green)]' : 'bg-red-500'"></span>
            <Wifi v-if="online && settings.hasApiKey" class="w-3 h-3" />
            <WifiOff v-else class="w-3 h-3" />
            <span>{{ online && settings.hasApiKey ? 'En ligne' : 'Hors ligne' }}</span>
          </span>
        </div>
      </div>
      <div class="relative" v-if="hasMessages">
        <button
          class="p-2 rounded-lg hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
          title="Exporter"
          @click="showExport = !showExport"
        >
          <Download class="w-5 h-5" />
        </button>
        <div
          v-if="showExport"
          class="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 border border-[color:var(--ecobank-gray)] dark:border-slate-700 rounded-lg shadow-lg overflow-hidden z-10"
          @click.stop
        >
          <button class="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-700 text-left" @click="exportPdf">
            <FileDown class="w-4 h-4" /> Exporter en PDF
          </button>
          <button class="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-700 text-left" @click="exportTxt">
            <FileDown class="w-4 h-4" /> Exporter en .txt
          </button>
          <button class="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-700 text-left" @click="copyShareLink">
            <Share2 class="w-4 h-4" /> Copier le lien
          </button>
        </div>
      </div>
    </header>

    <div v-if="!hasMessages" class="flex-1 flex flex-col overflow-y-auto scrollbar-thin">
      <WelcomeScreen />
      <QuickActions />
    </div>

    <div
      v-else
      ref="messagesEl"
      class="flex-1 overflow-y-auto scrollbar-thin px-4 py-6"
    >
      <div class="max-w-4xl mx-auto">
        <MessageBubble
          v-for="(m, i) in chat.currentMessages"
          :key="m.id"
          :message="m"
          :is-last="i === chat.currentMessages.length - 1 && m.role === 'assistant' && !chat.isStreaming"
          @regenerate="regenerateLastAssistant"
        />
      </div>
    </div>

    <InputBar @open-upload="emit('open-upload')" @open-settings="emit('open-settings')" />
  </section>
</template>
