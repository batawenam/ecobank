<script setup>
import { ref, computed } from 'vue';
import { Plus, Search, Trash2, Settings, FileText, MessageSquare, X } from 'lucide-vue-next';
import { useChatStore } from '../stores/chat.js';
import { useDocumentsStore } from '../stores/documents.js';
import { useSettingsStore } from '../stores/settings.js';
import { getDepartmentLabel, DEPARTMENTS } from '../lib/supabase.js';

const emit = defineEmits(['open-upload', 'open-settings', 'close']);

const chat = useChatStore();
const documents = useDocumentsStore();
const settings = useSettingsStore();

const search = ref('');

const filteredGroups = computed(() => {
  const q = search.value.trim().toLowerCase();
  const filter = (list) =>
    !q
      ? list
      : list.filter(c =>
          c.title.toLowerCase().includes(q) ||
          c.messages.some(m => (m.content || '').toLowerCase().includes(q))
        );
  const groups = chat.groupedConversations;
  return {
    today: filter(groups.today),
    week: filter(groups.week),
    older: filter(groups.older),
  };
});

function highlight(text) {
  const q = search.value.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`(${escaped})`, 'ig'), '<mark class="bg-[color:var(--ecobank-orange)]/30 rounded px-0.5">$1</mark>');
}

function startNew() {
  chat.createConversation();
  emit('close');
}

function selectConv(id) {
  chat.selectConversation(id);
  emit('close');
}

function removeConv(id, e) {
  e.stopPropagation();
  if (confirm('Supprimer cette conversation ?')) chat.deleteConversation(id);
}
</script>

<template>
  <aside class="w-[280px] h-full flex flex-col bg-white dark:bg-slate-900 border-r border-[color:var(--ecobank-gray)] dark:border-slate-700">
    <div class="p-4 border-b border-[color:var(--ecobank-gray)] dark:border-slate-700">
      <div class="flex items-center justify-between mb-3">
        <img src="/logo-ecobank.svg" alt="ECOBANK" class="h-9" />
        <button class="md:hidden p-1 rounded hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800" @click="emit('close')">
          <X class="w-5 h-5" />
        </button>
      </div>
      <div v-if="settings.department" class="mb-3 px-2.5 py-2 rounded-lg bg-[color:var(--ecobank-gray-light)] dark:bg-slate-800 flex items-center gap-2">
        <span class="text-lg">{{ DEPARTMENTS.find(d => d.id === settings.department)?.icon || '🏦' }}</span>
        <div class="flex-1 min-w-0">
          <p class="text-[11px] text-[color:var(--ecobank-text-muted)] leading-tight">Département</p>
          <p class="text-xs font-semibold truncate text-[color:var(--ecobank-text)] dark:text-slate-100">{{ getDepartmentLabel(settings.department) }}</p>
        </div>
        <button
          class="text-[11px] px-2 py-0.5 rounded text-[color:var(--ecobank-blue)] hover:bg-[color:var(--ecobank-blue)]/10 font-medium"
          title="Changer de département"
          @click="emit('open-settings')"
        >Changer</button>
      </div>
      <button
        class="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[color:var(--ecobank-blue)] text-white hover:bg-[color:var(--ecobank-blue-light)] font-medium text-sm transition-colors"
        @click="startNew"
      >
        <Plus class="w-4 h-4" />
        <span>Nouvelle conversation</span>
      </button>
    </div>

    <div class="p-3 border-b border-[color:var(--ecobank-gray)] dark:border-slate-700">
      <div class="relative">
        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--ecobank-text-muted)]" />
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher…"
          class="w-full pl-9 pr-3 py-2 rounded-lg bg-[color:var(--ecobank-gray-light)] dark:bg-slate-800 border border-transparent focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm"
        />
      </div>
    </div>

    <div class="flex-1 overflow-y-auto scrollbar-thin px-2 py-2">
      <template v-for="(list, key) in filteredGroups" :key="key">
        <div v-if="list.length" class="mb-3">
          <h4 class="text-[11px] font-semibold uppercase tracking-wide text-[color:var(--ecobank-text-muted)] px-2 mb-1.5">
            {{ { today: "Aujourd'hui", week: 'Cette semaine', older: 'Plus ancien' }[key] }}
          </h4>
          <div
            v-for="conv in list"
            :key="conv.id"
            role="button"
            tabindex="0"
            class="group w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-sm transition-colors mb-0.5 cursor-pointer"
            :class="conv.id === chat.currentId
              ? 'bg-[color:var(--ecobank-blue)]/10 dark:bg-[color:var(--ecobank-blue-light)]/20 text-[color:var(--ecobank-blue)] dark:text-[color:var(--ecobank-blue-light)]'
              : 'hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800 text-[color:var(--ecobank-text)] dark:text-slate-200'"
            @click="selectConv(conv.id)"
            @keydown.enter="selectConv(conv.id)"
          >
            <MessageSquare class="w-4 h-4 flex-shrink-0 opacity-60" />
            <span class="truncate flex-1" v-html="highlight(conv.title)"></span>
            <button
              class="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 hover:text-red-600 transition-opacity"
              @click="(e) => removeConv(conv.id, e)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </template>
      <p
        v-if="!filteredGroups.today.length && !filteredGroups.week.length && !filteredGroups.older.length"
        class="text-sm text-center text-[color:var(--ecobank-text-muted)] py-6 px-3"
      >
        {{ search ? 'Aucun résultat.' : "Aucune conversation pour l'instant." }}
      </p>
    </div>

    <div class="border-t border-[color:var(--ecobank-gray)] dark:border-slate-700 p-2">
      <button
        class="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
        @click="emit('open-upload')"
      >
        <FileText class="w-4 h-4 opacity-70" />
        <span>Documents</span>
        <span
          v-if="documents.activeDocuments.length"
          class="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-[color:var(--ecobank-green)]/15 text-[color:var(--ecobank-green-dark)] font-semibold"
        >{{ documents.activeDocuments.length }}</span>
      </button>
      <button
        class="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
        @click="emit('open-settings')"
      >
        <Settings class="w-4 h-4 opacity-70" />
        <span>Paramètres</span>
        <span v-if="settings.tokensUsed" class="ml-auto text-[10px] text-[color:var(--ecobank-text-muted)]">
          {{ settings.tokensUsed.toLocaleString('fr-FR') }} tok.
        </span>
      </button>
    </div>
  </aside>
</template>
