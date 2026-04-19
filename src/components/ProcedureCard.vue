<script setup>
import { FileText } from 'lucide-vue-next';

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  badge: { type: String, default: '' },
});
</script>

<template>
  <div class="flex items-start gap-3 p-4 rounded-xl bg-white dark:bg-slate-800 border border-[color:var(--ecobank-gray)] dark:border-slate-700 hover:shadow-md transition-shadow">
    <div class="w-10 h-10 rounded-lg bg-[color:var(--ecobank-green)]/10 flex items-center justify-center flex-shrink-0">
      <FileText class="w-5 h-5 text-[color:var(--ecobank-green)]" />
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-1">
        <h4 class="font-semibold text-[color:var(--ecobank-text)] dark:text-slate-100 truncate">{{ title }}</h4>
        <span
          v-if="badge"
          class="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[color:var(--ecobank-orange)]/15 text-[color:var(--ecobank-orange)]"
        >{{ badge }}</span>
      </div>
      <p v-if="description" class="text-sm text-[color:var(--ecobank-text-muted)] line-clamp-2">{{ description }}</p>
    </div>
  </div>
</template>
