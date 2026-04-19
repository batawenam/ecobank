import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = (url && key) ? createClient(url, key) : null;

export const isSupabaseReady = Boolean(supabase);

export const DEPARTMENTS = [
  { id: 'conformite', label: 'Conformité', icon: '🛡️' },
  { id: 'credit', label: 'Crédit', icon: '📋' },
  { id: 'caisse', label: 'Caisse & Opérations', icon: '💸' },
  { id: 'rh', label: 'Ressources Humaines', icon: '👥' },
  { id: 'it', label: 'IT & Sécurité', icon: '🔒' },
  { id: 'service-client', label: 'Service Client', icon: '🏦' },
  { id: 'direction', label: 'Direction', icon: '⭐' },
];

export function getDepartmentLabel(id) {
  return DEPARTMENTS.find(d => d.id === id)?.label || id;
}
