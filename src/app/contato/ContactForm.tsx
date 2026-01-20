"use client";

import { useState } from 'react';
import { Send, CheckCircle } from 'lucide-react';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setMessage('');

    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name');
    const email = formData.get('email');
    const formMessage = formData.get('message');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: formMessage }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Falha no envio do e-mail.');
      }

      setStatus('success');
      setMessage('Sua mensagem foi enviada com sucesso! Responderemos em breve.');
      (e.target as HTMLFormElement).reset();

    } catch (error) {
      console.error('Erro no formulário de contato:', error);
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Ocorreu um erro. Por favor, tente novamente mais tarde.');
    }
  };

  return (
    <>
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
        {status !== 'success' ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#AAB2C8] mb-2">Seu Nome</label>
              <input type="text" id="name" name="name" required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" placeholder="Nome e Sobrenome" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#AAB2C8] mb-2">Seu E-mail</label>
              <input type="email" id="email" name="email" required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" placeholder="voce@email.com" />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-[#AAB2C8] mb-2">Sua Mensagem</label>
              <textarea id="message" name="message" required rows={5} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" placeholder="Digite sua dúvida ou sugestão aqui..."></textarea>
            </div>
            <div>
              <button type="submit" disabled={status === 'sending'} className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 text-white ${status === 'sending' ? 'bg-white/20 cursor-not-allowed' : 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105'}`}>
                {status === 'sending' ? (<><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Enviando...</>) : (<>Enviar Mensagem<Send className="w-5 h-5" /></>)}
              </button>
            </div>
            {status === 'error' && (<p className="text-center text-red-400 mt-4">{message}</p>)}
          </form>
        ) : (
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Obrigado!</h3>
            <p className="text-[#AAB2C8]">{message}</p>
          </div>
        )}
      </div>
      <div className="text-center mt-12">
          <p className="text-[#AAB2C8]">
              Se preferir, envie um e-mail diretamente para:<br />
              <a href="mailto:contato@qiinovation.com.br" className="text-[#00D1B2] font-semibold hover:underline">
                  contato@qiinovation.com.br
              </a>
          </p>
      </div>
    </>
  );
}