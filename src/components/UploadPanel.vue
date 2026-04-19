<script setup>
import { ref, computed } from 'vue';
import { UploadCloud, X, RefreshCw } from 'lucide-vue-next';
import DocItem from './DocItem.vue';
import { useDocumentsStore } from '../stores/documents.js';
import { useSettingsStore } from '../stores/settings.js';
import { getDepartmentLabel } from '../lib/supabase.js';

defineProps({ open: Boolean });
const emit = defineEmits(['close']);

const documents = useDocumentsStore();
const settings = useSettingsStore();
const fileInput = ref(null);
const dragOver = ref(false);
const sharePublic = ref(false);

const groupedDocs = computed(() => {
  const dept = settings.department;
  const mine = [];
  const shared = [];
  for (const d of documents.documents) {
    if (d.department === dept) mine.push(d);
    else shared.push(d);
  }
  return { mine, shared };
});

async function handleFiles(fileList) {
  const files = Array.from(fileList).filter(f => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
  for (const file of files) {
    try {
      await documents.addPdf(file, { isPublic: sharePublic.value });
    } catch (err) {
      console.error('Upload failed', err);
    }
  }
}

function onFilePick(e) {
  if (e.target.files?.length) handleFiles(e.target.files);
  e.target.value = '';
}

function onDrop(e) {
  dragOver.value = false;
  if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
}
</script>

<template>
  <teleport to="body">
    <transition name="fade">
      <div v-if="open" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" @click.self="emit('close')">
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-enter">
          <div class="flex items-center justify-between p-4 border-b border-[color:var(--ecobank-gray)] dark:border-slate-700">
            <div>
              <h3 class="font-semibold text-lg text-[color:var(--ecobank-text)] dark:text-slate-100">Base de connaissances</h3>
              <p class="text-xs text-[color:var(--ecobank-text-muted)] mt-0.5">
                Département : <span class="font-medium">{{ settings.department ? getDepartmentLabel(settings.department) : '—' }}</span>
              </p>
            </div>
            <div class="flex items-center gap-1">
              <button
                class="p-1.5 rounded-lg hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800"
                title="Rafraîchir"
                :disabled="documents.loading"
                @click="documents.fetchAll()"
              >
                <RefreshCw class="w-4 h-4" :class="documents.loading ? 'animate-spin' : ''" />
              </button>
              <button class="p-1.5 rounded-lg hover:bg-[color:var(--ecobank-gray-light)] dark:hover:bg-slate-800" @click="emit('close')">
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="p-4 overflow-y-auto scrollbar-thin">
            <div class="flex items-center justify-between mb-3">
              <label class="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" v-model="sharePublic" class="rounded" />
                <span>Partager avec <strong>tous les départements</strong></span>
              </label>
            </div>

            <div
              class="border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer"
              :class="dragOver
                ? 'border-[color:var(--ecobank-blue)] bg-[color:var(--ecobank-blue)]/5'
                : 'border-[color:var(--ecobank-gray)] dark:border-slate-700 hover:border-[color:var(--ecobank-blue-light)]'"
              @dragover.prevent="dragOver = true"
              @dragleave.prevent="dragOver = false"
              @drop.prevent="onDrop"
              @click="fileInput?.click()"
            >
              <UploadCloud class="w-10 h-10 mx-auto text-[color:var(--ecobank-blue)] mb-2" />
              <p class="font-medium text-[color:var(--ecobank-text)] dark:text-slate-100">Déposez vos PDF ou cliquez pour sélectionner</p>
              <p class="text-sm text-[color:var(--ecobank-text-muted)] mt-1">
                <span v-if="sharePublic">Accessibles à <strong>tous les départements</strong>.</span>
                <span v-else>Visibles uniquement par le département <strong>{{ settings.department ? getDepartmentLabel(settings.department) : '' }}</strong>.</span>
              </p>
              <input ref="fileInput" type="file" accept="application/pdf,.pdf" multiple class="hidden" @change="onFilePick" />
            </div>

            <div v-if="documents.uploading" class="mt-4">
              <div class="flex justify-between text-xs text-[color:var(--ecobank-text-muted)] mb-1">
                <span>Upload et extraction…</span>
                <span>{{ Math.round(documents.uploadProgress * 100) }}%</span>
              </div>
              <div class="h-1.5 bg-[color:var(--ecobank-gray)] dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  class="h-full bg-[color:var(--ecobank-green)] transition-all"
                  :style="{ width: (documents.uploadProgress * 100) + '%' }"
                ></div>
              </div>
            </div>

            <p v-if="documents.uploadError" class="mt-3 text-sm text-red-500">{{ documents.uploadError }}</p>
            <p v-if="documents.loadError" class="mt-3 text-sm text-red-500">{{ documents.loadError }}</p>

            <section v-if="groupedDocs.mine.length" class="mt-6">
              <h4 class="text-xs font-semibold uppercase tracking-wide text-[color:var(--ecobank-text-muted)] mb-2">
                Mon département ({{ groupedDocs.mine.length }})
              </h4>
              <div class="space-y-2">
                <DocItem
                  v-for="doc in groupedDocs.mine"
                  :key="doc.id"
                  :doc="doc"
                  @toggle-active="documents.toggleActive(doc.id)"
                  @toggle-public="documents.togglePublic(doc.id)"
                  @remove="documents.removeDocument(doc.id)"
                />
              </div>
            </section>

            <section v-if="groupedDocs.shared.length" class="mt-6">
              <h4 class="text-xs font-semibold uppercase tracking-wide text-[color:var(--ecobank-text-muted)] mb-2">
                Partagés par d'autres départements ({{ groupedDocs.shared.length }})
              </h4>
              <div class="space-y-2">
                <DocItem
                  v-for="doc in groupedDocs.shared"
                  :key="doc.id"
                  :doc="doc"
                  read-only
                  @toggle-active="documents.toggleActive(doc.id)"
                />
              </div>
            </section>

            <p v-if="!documents.loading && !documents.documents.length" class="text-center text-sm text-[color:var(--ecobank-text-muted)] py-8">
              Aucun document pour l'instant.
            </p>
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
