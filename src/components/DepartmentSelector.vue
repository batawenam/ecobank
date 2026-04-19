<script setup>
import { ref, computed } from 'vue';
import { Sparkles } from 'lucide-vue-next';
import { DEPARTMENTS } from '../lib/supabase.js';
import { useSettingsStore } from '../stores/settings.js';

const emit = defineEmits(['done']);

const settings = useSettingsStore();
const name = ref(settings.userName || '');
const selected = ref(settings.department || '');

const canSubmit = computed(() => name.value.trim().length > 1 && selected.value);

function submit() {
  if (!canSubmit.value) return;
  settings.userName = name.value.trim();
  settings.department = selected.value;
  emit('done');
}
</script>

<template>
  <div class="fixed inset-0 z-50 bg-gradient-to-br from-[color:var(--ecobank-blue)] to-[color:var(--ecobank-blue-light)] flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full animate-enter">
      <div class="p-6 md:p-8">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-12 h-12 rounded-xl bg-[color:var(--ecobank-blue)] flex items-center justify-center">
            <Sparkles class="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 class="text-xl md:text-2xl font-bold text-[color:var(--ecobank-text)] dark:text-slate-100">Bienvenue sur ECOBANK Assistant</h2>
            <p class="text-sm text-[color:var(--ecobank-text-muted)]">Identifiez-vous pour accéder aux procédures</p>
          </div>
        </div>

        <div class="space-y-5 mt-6">
          <div>
            <label class="block text-sm font-medium mb-1.5 text-[color:var(--ecobank-text)] dark:text-slate-200">Votre nom</label>
            <input
              v-model="name"
              type="text"
              placeholder="Ex: Aminata Diallo"
              class="w-full px-3 py-2.5 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm"
              @keydown.enter="submit"
            />
          </div>

          <div>
            <label class="block text-sm font-medium mb-2 text-[color:var(--ecobank-text)] dark:text-slate-200">Sélectionnez votre département</label>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
              <button
                v-for="dept in DEPARTMENTS"
                :key="dept.id"
                class="flex flex-col items-center justify-center gap-1 p-3 rounded-xl border-2 text-center transition-all"
                :class="selected === dept.id
                  ? 'border-[color:var(--ecobank-blue)] bg-[color:var(--ecobank-blue)]/5'
                  : 'border-[color:var(--ecobank-gray)] dark:border-slate-700 hover:border-[color:var(--ecobank-blue-light)]'"
                @click="selected = dept.id"
              >
                <span class="text-2xl">{{ dept.icon }}</span>
                <span class="text-xs font-medium text-[color:var(--ecobank-text)] dark:text-slate-200">{{ dept.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-[color:var(--ecobank-gray)] dark:border-slate-700 flex items-center justify-between">
          <p class="text-xs text-[color:var(--ecobank-text-muted)]">Vos réponses et documents resteront contextualisés à votre département.</p>
          <button
            class="px-5 py-2.5 rounded-xl bg-[color:var(--ecobank-blue)] text-white hover:bg-[color:var(--ecobank-blue-light)] font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            :disabled="!canSubmit"
            @click="submit"
          >Continuer</button>
        </div>
      </div>
    </div>
  </div>
</template>
