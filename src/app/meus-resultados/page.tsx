"use client";

import { useState } from 'react';
import { Brain, ArrowLeft, Send, CheckCircle, Mail } from 'lucide-react';
import Link from 'next/link';

export default function MeusResultadosPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setMessage('');

    try {
      const response = await fetch('/api/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Falha ao solicitar o acesso.');
      }

      // Para fins de teste, exibimos o link no console do navegador
      console.log("Link Mágico (para testes):", result.magicLink);
      
      setStatus('success');
      setMessage(`Se houver resultados associados a ${email}, um link de acesso foi enviado para sua caixa de entrada.`);

    } catch (error) {
      console.error('Erro na solicitação de acesso:', error);
      setStatus('error');
      setMessage('Ocorreu um erro. Por favor, tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1222]">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                QI Inovation
              </span>
            </Link>
            
            <Link 
              href="/"
              className="flex items-center gap-2 text-[#AAB2C8] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </Link>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
            <Mail className="w-16 h-16 text-[#00D1B2] mx-auto mb-6" />
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Acessar Meus Resultados
            </h1>
            <p className="text-lg text-[#AAB2C8] leading-relaxed">
                Digite o e-mail que você usou na compra e enviaremos um link de acesso seguro para você.
            </p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
          {status !== 'success' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#AAB2C8] mb-2">Seu E-mail</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7] transition-colors"
                  placeholder="voce@email.com"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 text-white ${
                    status === 'sending'
                      ? 'bg-white/20 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105'
                  }`}
                >
                  {status === 'sending' ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Enviando...
                    </>
                  ) : (
                    <>
                      Enviar Link de Acesso
                      <Send className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
              {message && status === 'error' && (
                <p className="text-center text-red-400">{message}</p>
              )}
            </form>
          ) : (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">Verifique seu E-mail</h3>
              <p className="text-[#AAB2C8]">{message}</p>
              <p className="text-xs text-gray-500 mt-4">(Para fins de teste, o link também foi exibido no console do navegador)</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}