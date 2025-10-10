import { createClient } from '@supabase/supabase-js';

// Pega as chaves de acesso do seu arquivo .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cria e exporta o "conector" do Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);