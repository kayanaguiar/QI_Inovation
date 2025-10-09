"use client";

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Brain, ArrowLeft, Trophy, Calendar } from 'lucide-react';
import Link from 'next/link';

// CORREÇÃO: Definindo um tipo para os objetos de resultado
type Result = Record<string, string>;

// Componente principal que usa Suspense
export default function ResultadosDaContaPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ResultadosContent />
    </Suspense>
  );
}

// Componente que contém a lógica principal
function ResultadosContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [results, setResults] = useState<Result[]>([]); // CORREÇÃO: Usando o tipo Result
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchResults = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Token de acesso não encontrado. Por favor, solicite um novo link.');
        return;
      }

      try {
        const response = await fetch('/api/get-my-results', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Não foi possível buscar seus resultados.');
        }
        
        // CORREÇÃO: Ordenando os resultados por data aqui
        const sortedResults = data.results.sort((a: Result, b: Result) => 
          new Date(b.Data).getTime() - new Date(a.Data).getTime() // Mais recentes primeiro
        );

        setResults(sortedResults);
        setStatus('success');

      } catch (error: unknown) { // CORREÇÃO: 'any' para 'unknown'
        if (error instanceof Error) {
            setMessage(error.message);
        } else {
            setMessage('Ocorreu um erro desconhecido');
        }
        setStatus('error');
      }
    };

    fetchResults();
  }, [token]);

  return (
    <div className="min-h-screen bg-[#0F1222]">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
            <Trophy className="w-16 h-16 text-[#00D1B2] mx-auto mb-6" />
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Meus Resultados
            </h1>
        </div>

        {status === 'loading' && <LoadingState isPageContent={true} />}
        
        {status === 'error' && <ErrorState message={message} />}

        {status === 'success' && (
          <div className="space-y-6">
            {results.length > 0 ? (
              results.map((result: Result, index: number) => ( // CORREÇÃO: Adicionando tipos
                <Link 
                  key={result.ID_do_Quiz || index}
                  href={`/resultado/${result.ID_do_Quiz}`}
                  className="block bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        Resultado do Teste #{index + 1}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-[#AAB2C8]">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(result.Data).toLocaleString('pt-BR', { 
                            day: '2-digit', 
                            month: '2-digit', 
                            year: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-[#AAB2C8]">Seu QI Estimado</p>
                      <p className="text-3xl font-bold text-[#00D1B2]">{result.QI_Estimado}</p>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center bg-white/5 border border-white/10 rounded-2xl p-8">
                <p className="text-[#AAB2C8]">Nenhum resultado pago encontrado para este e-mail.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// Componentes auxiliares (Header, LoadingState, ErrorState)
function Header() {
  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>QI Inovation</span>
          </Link>
          <Link href="/meus-resultados" className="flex items-center gap-2 text-[#AAB2C8] hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Solicitar Novo Link</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function LoadingState({ isPageContent = false } : { isPageContent?: boolean }) {
  const wrapperClassName = isPageContent ? "" : "min-h-screen bg-[#0F1222] flex items-center justify-center";
  return (
    <div className={wrapperClassName}>
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-2 border-[#6C5CE7] border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-[#AAB2C8]">Validando acesso e buscando resultados...</p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="text-center bg-red-900/20 border border-red-500/30 rounded-2xl p-8">
      <h3 className="text-xl font-bold text-red-400 mb-2">Acesso Negado</h3>
      <p className="text-red-400/80">{message}</p>
      <Link href="/meus-resultados" className="inline-block mt-6 bg-white/10 text-white px-6 py-2 rounded-xl font-semibold hover:bg-white/20">
        Tentar Novamente
      </Link>
    </div>
  );
}