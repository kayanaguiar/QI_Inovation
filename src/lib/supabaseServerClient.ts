import { createClient } from '@supabase/supabase-js';

// Pega as chaves de acesso do seu arquivo .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// Pega a chave de SERVIÇO, que tem poder de escrita
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Cria e exporta o "conector" do Supabase para o servidor
export const supabaseServer = createClient(supabaseUrl, supabaseServiceKey);