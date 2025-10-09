import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import DashboardTable from './DashboardTable'; // Usaremos um componente de cliente para a tabela

// A página principal continua como um Componente de Servidor para proteger a rota
export default async function DadosCompletosPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session');
  let isLoggedIn = false;

  if (token) {
    try {
      jwt.verify(token.value, process.env.JWT_SECRET!);
      isLoggedIn = true;
    } catch (error) {
      isLoggedIn = false;
    }
  }

  if (!isLoggedIn) {
    return (
        <div className="min-h-screen bg-[#0F1222] text-white p-8">
            <h1 className="text-3xl font-bold text-red-400">Acesso Negado</h1>
            <p>Você precisa estar logado para ver esta página.</p>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F1222] text-white p-4 sm:p-8">
      <div className="flex items-center gap-4 mb-6">
        {/* --- BOTÃO DE VOLTAR ADICIONADO AQUI --- */}
        <Link href="/admin" className="flex items-center gap-2 text-sm bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors">
            <ArrowLeft size={16} /> Voltar ao Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Tabela de Dados Completos</h1>
      </div>
      <DashboardTable />
    </div>
  );
}