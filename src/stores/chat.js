import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

const STORAGE_KEY = 'ecobank-chat';
const MAX_CONTEXT_EXCHANGES = 10;

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { conversations: [], currentId: null };
    const parsed = JSON.parse(raw);
    return {
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
      currentId: parsed.currentId || null,
    };
  } catch {
    return { conversations: [], currentId: null };
  }
}

export const useChatStore = defineStore('chat', () => {
  const initial = loadState();
  const conversations = ref(initial.conversations);
  const currentId = ref(initial.currentId);
  const isStreaming = ref(false);
  const streamError = ref(null);

  const currentConversation = computed(() =>
    conversations.value.find(c => c.id === currentId.value) || null
  );

  const currentMessages = computed(() => currentConversation.value?.messages || []);

  const groupedConversations = computed(() => {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const startOfWeek = startOfToday - 7 * 86400000;
    const groups = { today: [], week: [], older: [] };
    [...conversations.value]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .forEach(c => {
        if (c.updatedAt >= startOfToday) groups.today.push(c);
        else if (c.updatedAt >= startOfWeek) groups.week.push(c);
        else groups.older.push(c);
      });
    return groups;
  });

  function createConversation(firstMessage = null) {
    const conv = {
      id: uid(),
      title: 'Nouvelle conversation',
      messages: firstMessage ? [firstMessage] : [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    conversations.value.unshift(conv);
    currentId.value = conv.id;
    return conv;
  }

  function ensureCurrent() {
    if (!currentConversation.value) createConversation();
    return currentConversation.value;
  }

  function selectConversation(id) {
    currentId.value = id;
  }

  function deleteConversation(id) {
    const idx = conversations.value.findIndex(c => c.id === id);
    if (idx === -1) return;
    conversations.value.splice(idx, 1);
    if (currentId.value === id) currentId.value = conversations.value[0]?.id || null;
  }

  function addMessage(role, content = '', extra = {}) {
    const conv = ensureCurrent();
    const msg = {
      id: uid(),
      role,
      content,
      createdAt: Date.now(),
      rating: null,
      ...extra,
    };
    conv.messages.push(msg);
    conv.updatedAt = Date.now();
    if (conv.title === 'Nouvelle conversation' && role === 'user' && content) {
      conv.title = content.slice(0, 48) + (content.length > 48 ? '…' : '');
    }
    return msg;
  }

  function appendToMessage(messageId, chunk) {
    const conv = currentConversation.value;
    if (!conv) return;
    const msg = conv.messages.find(m => m.id === messageId);
    if (msg) {
      msg.content += chunk;
      conv.updatedAt = Date.now();
    }
  }

  function setMessageContent(messageId, content) {
    const conv = currentConversation.value;
    if (!conv) return;
    const msg = conv.messages.find(m => m.id === messageId);
    if (msg) {
      msg.content = content;
      conv.updatedAt = Date.now();
    }
  }

  function removeMessage(messageId) {
    const conv = currentConversation.value;
    if (!conv) return;
    const idx = conv.messages.findIndex(m => m.id === messageId);
    if (idx !== -1) conv.messages.splice(idx, 1);
  }

  function rateMessage(messageId, rating) {
    const conv = currentConversation.value;
    if (!conv) return;
    const msg = conv.messages.find(m => m.id === messageId);
    if (msg) msg.rating = msg.rating === rating ? null : rating;
  }

  function getContextMessages() {
    const conv = currentConversation.value;
    if (!conv) return [];
    const recent = conv.messages.slice(-MAX_CONTEXT_EXCHANGES * 2);
    return recent
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }));
  }

  function searchConversations(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return conversations.value;
    return conversations.value.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.messages.some(m => (m.content || '').toLowerCase().includes(q))
    );
  }

  function importFromShared(payload) {
    try {
      if (!payload || !Array.isArray(payload.messages)) return null;
      const conv = {
        id: uid(),
        title: payload.title || 'Conversation partagée',
        messages: payload.messages.map(m => ({ id: uid(), rating: null, createdAt: Date.now(), ...m })),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      conversations.value.unshift(conv);
      currentId.value = conv.id;
      return conv;
    } catch {
      return null;
    }
  }

  watch([conversations, currentId], () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      conversations: conversations.value,
      currentId: currentId.value,
    }));
  }, { deep: true });

  return {
    conversations,
    currentId,
    currentConversation,
    currentMessages,
    groupedConversations,
    isStreaming,
    streamError,
    createConversation,
    ensureCurrent,
    selectConversation,
    deleteConversation,
    addMessage,
    appendToMessage,
    setMessageContent,
    removeMessage,
    rateMessage,
    getContextMessages,
    searchConversations,
    importFromShared,
  };
});
