<script setup>
import { computed } from 'vue';
import { getQuickActions } from '../utils/promptBuilder.js';
import { getDepartmentLabel } from '../lib/supabase.js';
import { useStreamingChat } from '../composables/useStreamingChat.js';
import { useSettingsStore } from '../stores/settings.js';

const { sendUserMessage } = useStreamingChat();
const settings = useSettingsStore();

const actions = computed(() => getQuickActions(settings.department));
const deptLabel = computed(() => settings.department ? getDepartmentLabel(settings.department) : null);

function trigger(action) {
  if (!settings.hasApiKey) return;
  sendUserMessage(action.prompt);
}
</script>

<template>
  <div class="max-w-3xl mx-auto w-full px-4 pb-4">
    <h3 class="text-sm font-medium text-[color:var(--ecobank-text-muted)] mb-3">
      Raccourcis procédures
      <span v-if="deptLabel" class="ml-1 text-[color:var(--ecobank-blue)] font-semibold">— {{ deptLabel }}</span>
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
      <button
        v-for="action in actions"
        :key="action.id"
        class="group flex items-center gap-2 p-3 rounded-xl border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[color:var(--ecobank-blue)] hover:shadow-sm text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!settings.hasApiKey"
        @click="trigger(action)"
      >
        <span class="text-xl">{{ action.icon }}</span>
        <span class="text-sm font-medium text-[color:var(--ecobank-text)] dark:text-slate-100 group-hover:text-[color:var(--ecobank-blue)] dark:group-hover:text-[color:var(--ecobank-blue-light)]">{{ action.label }}</span>
      </button>
    </div>
  </div>
</template>
