<script setup>
import { Shield, Sparkles, FileCheck } from 'lucide-vue-next';
import ProcedureCard from './ProcedureCard.vue';
import { useSettingsStore } from '../stores/settings.js';

const settings = useSettingsStore();
</script>

<template>
  <div class="flex-1 flex flex-col items-center justify-center px-6 py-8">
    <div class="max-w-3xl w-full text-center">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[color:var(--ecobank-blue)] to-[color:var(--ecobank-blue-light)] mb-4 shadow-lg">
        <Sparkles class="w-8 h-8 text-white" />
      </div>
      <h1 class="text-3xl md:text-4xl font-bold text-[color:var(--ecobank-text)] dark:text-slate-100 mb-2">
        Bienvenue<span v-if="settings.userName">, {{ settings.userName }}</span>
      </h1>
      <p class="text-[color:var(--ecobank-text-muted)] text-base md:text-lg mb-8">
        Votre assistant pour les procédures internes ECOBANK Sénégal.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-left mb-8">
        <ProcedureCard title="Base de connaissances" description="Accès rapide aux procédures internes" />
        <ProcedureCard title="Conformité" description="Règles BCEAO, UEMOA, KYC/AML" badge="Officiel" />
        <ProcedureCard title="Documents joints" description="Chargez vos PDF de procédures" />
      </div>

      <div class="flex flex-wrap items-center justify-center gap-3 text-sm text-[color:var(--ecobank-text-muted)]">
        <span class="flex items-center gap-1.5"><Shield class="w-4 h-4 text-[color:var(--ecobank-green)]" /> Données locales</span>
        <span class="flex items-center gap-1.5"><FileCheck class="w-4 h-4 text-[color:var(--ecobank-green)]" /> Historique sauvegardé</span>
      </div>
    </div>
  </div>
</template>
