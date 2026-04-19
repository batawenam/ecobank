<script setup>
import { FileText, Trash2, Globe, Lock } from 'lucide-vue-next';
import { getDepartmentLabel } from '../lib/supabase.js';

defineProps({
  doc: { type: Object, required: true },
  readOnly: { type: Boolean, default: false },
});

defineEmits(['toggle-active', 'toggle-public', 'remove']);

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' Ko';
  return (bytes / 1024 / 1024).toFixed(1) + ' Mo';
}
</script>

<template>
  <div class="flex items-center gap-3 p-3 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-[color:var(--ecobank-gray-light)] dark:bg-slate-800">
    <FileText class="w-5 h-5 text-[color:var(--ecobank-blue)] flex-shrink-0" />
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 flex-wrap">
        <p class="text-sm font-medium truncate">{{ doc.name }}</p>
        <span
          v-if="doc.is_public"
          class="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-[color:var(--ecobank-green)]/15 text-[color:var(--ecobank-green-dark)] flex items-center gap-0.5"
        >
          <Globe class="w-2.5 h-2.5" /> public
        </span>
        <span
          v-else
          class="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-[color:var(--ecobank-blue)]/10 text-[color:var(--ecobank-blue)]"
        >{{ getDepartmentLabel(doc.department) }}</span>
      </div>
      <p class="text-xs text-[color:var(--ecobank-text-muted)]">
        {{ doc.uploaded_by || 'anonyme' }}<span v-if="doc.size_bytes"> · {{ formatSize(doc.size_bytes) }}</span>
      </p>
    </div>
    <label class="flex items-center gap-1.5 text-xs cursor-pointer">
      <input type="checkbox" :checked="doc.active" class="rounded" @change="$emit('toggle-active')" />
      <span v-if="doc.active" class="text-[color:var(--ecobank-green-dark)]">actif</span>
      <span v-else class="text-[color:var(--ecobank-text-muted)]">inactif</span>
    </label>
    <button
      v-if="!readOnly"
      class="p-1.5 rounded hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
      :title="doc.is_public ? 'Rendre privé' : 'Rendre public'"
      @click="$emit('toggle-public')"
    >
      <Globe v-if="doc.is_public" class="w-4 h-4 text-[color:var(--ecobank-green)]" />
      <Lock v-else class="w-4 h-4 text-[color:var(--ecobank-text-muted)]" />
    </button>
    <button
      v-if="!readOnly"
      class="p-1.5 rounded hover:bg-red-100 hover:text-red-600 transition-colors"
      @click="$emit('remove')"
    >
      <Trash2 class="w-4 h-4" />
    </button>
  </div>
</template>
