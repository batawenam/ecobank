<script setup>
import { ref } from 'vue';
import { X, Eye, EyeOff, Sun, Moon, Trash2 } from 'lucide-vue-next';
import { useSettingsStore } from '../stores/settings.js';
import { DEPARTMENTS } from '../lib/supabase.js';

defineProps({ open: Boolean });
const emit = defineEmits(['close']);

const settings = useSettingsStore();
const showKey = ref(false);
const localKey = ref(settings.apiKey);
const localName = ref(settings.userName);
const localDept = ref(settings.department);
const localLang = ref(settings.language);

function save() {
  settings.apiKey = localKey.value.trim();
  settings.userName = localName.value.trim();
  settings.department = localDept.value.trim();
  settings.language = localLang.value;
  emit('close');
}

function confirmClear() {
  if (confirm("Effacer TOUTES les données locales (clé, historique, documents) ? Cette action est irréversible.")) {
    settings.clearAll();
    localKey.value = '';
    localName.value = '';
    localDept.value = '';
    localLang.value = 'fr';
    location.reload();
  }
}

const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
const envKeyMasked = envKey ? envKey.slice(0, 10) + '…' + envKey.slice(-4) : null;
</script>

<template>
  <teleport to="body">
    <transition name="fade">
      <div v-if="open" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="emit('close')">
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-enter">
          <div class="flex items-center justify-between p-4 border-b border-[color:var(--ecobank-gray)] dark:border-slate-700">
            <h3 class="font-semibold text-lg text-[color:var(--ecobank-text)] dark:text-slate-100">Paramètres</h3>
            <button class="p-1.5 rounded-lg hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800" @click="emit('close')">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="p-5 space-y-5 max-h-[70vh] overflow-y-auto scrollbar-thin">
            <div>
              <label class="block text-sm font-medium mb-1.5">Clé API Anthropic</label>
              <div class="relative">
                <input
                  v-model="localKey"
                  :type="showKey ? 'text' : 'password'"
                  placeholder="sk-ant-…"
                  class="w-full pl-3 pr-10 py-2 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm font-mono"
                />
                <button
                  class="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-700"
                  @click="showKey = !showKey"
                >
                  <EyeOff v-if="showKey" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
              <p v-if="envKeyMasked && !localKey" class="text-xs text-[color:var(--ecobank-green-dark)] mt-1.5">
                ✓ Clé chargée depuis .env.local : <span class="font-mono">{{ envKeyMasked }}</span>
              </p>
              <p v-else-if="!envKeyMasked && !localKey" class="text-xs text-[color:var(--ecobank-orange)] mt-1.5">
                Aucune clé définie. Ajoutez-la ici ou dans <code>.env.local</code>.
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium mb-1.5">Nom de l'employé</label>
                <input
                  v-model="localName"
                  type="text"
                  placeholder="Votre nom"
                  class="w-full px-3 py-2 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1.5">Département</label>
                <select
                  v-model="localDept"
                  class="w-full px-3 py-2 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm"
                >
                  <option value="">—</option>
                  <option v-for="d in DEPARTMENTS" :key="d.id" :value="d.id">{{ d.icon }} {{ d.label }}</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1.5">Langue</label>
              <select
                v-model="localLang"
                class="w-full px-3 py-2 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 focus:border-[color:var(--ecobank-blue-light)] focus:outline-none text-sm"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
                <option value="wo">Wolof</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium mb-1.5">Thème</label>
              <button
                class="flex items-center gap-2 px-3 py-2 rounded-lg border border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-700 text-sm"
                @click="settings.toggleTheme()"
              >
                <Sun v-if="settings.theme === 'light'" class="w-4 h-4" />
                <Moon v-else class="w-4 h-4" />
                <span>{{ settings.theme === 'light' ? 'Mode clair' : 'Mode sombre' }} — cliquer pour basculer</span>
              </button>
            </div>

            <div class="pt-3 border-t border-[color:var(--ecobank-gray)] dark:border-slate-700">
              <div class="flex items-center justify-between text-sm">
                <span class="text-[color:var(--ecobank-text-muted)]">Tokens utilisés cette session</span>
                <div class="flex items-center gap-2">
                  <span class="font-mono font-semibold">{{ settings.tokensUsed.toLocaleString('fr-FR') }}</span>
                  <button
                    class="text-xs px-2 py-1 rounded border border-[color:var(--ecobank-gray)] dark:border-slate-700 hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
                    @click="settings.resetTokens()"
                  >Réinitialiser</button>
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-[color:var(--ecobank-gray)] dark:border-slate-700">
              <button
                class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 text-sm font-medium"
                @click="confirmClear"
              >
                <Trash2 class="w-4 h-4" />
                Effacer toutes les données locales
              </button>
            </div>
          </div>

          <div class="flex justify-end gap-2 p-4 border-t border-[color:var(--ecobank-gray)] dark:border-slate-700 bg-[color:var(--ecobank-gray-light)] dark:bg-slate-800/50">
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium hover:bg-[color:var(--ecobank-gray)] dark:hover:bg-slate-700"
              @click="emit('close')"
            >Annuler</button>
            <button
              class="px-4 py-2 rounded-lg bg-[color:var(--ecobank-blue)] text-white hover:bg-[color:var(--ecobank-blue-light)] text-sm font-medium"
              @click="save"
            >Enregistrer</button>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
