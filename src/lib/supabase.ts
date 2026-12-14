import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Category = 'word' | 'proverb' | 'animal' | 'plant';

export interface Entry {
  id: string;
  encyclopedia: string;
  category: Category;
  title: string;
  title_plain: string;
  definition_local: string;
  example_local: string | null;
  title_en: string | null;
  definition_en: string | null;
  image_url: string | null;
  contributor_name: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export function normalizeVenda(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ḓ/g, 'd')
    .replace(/ḽ/g, 'l')
    .replace(/ṋ/g, 'n')
    .replace(/ṱ/g, 't')
    .replace(/ṅ/g, 'n')
    .trim();
}
