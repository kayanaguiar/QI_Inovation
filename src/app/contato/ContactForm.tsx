"use client";

import { useState } from 'react';
import { Brain, ArrowLeft, Send, Mail, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setMessage('');
    await new Promise(resolve => setTimeout(resolve, 1500));
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email');
    const name = formData.get('name');
    const text = formData.get('message');
    if (email && name && text) {
      console.log('Formulário enviado:', { email, name, message: text });
      setStatus('success');
      setMessage('Sua mensagem foi enviada com sucesso! Responderemos em breve.');
    } else {
      setStatus('error');
      setMessage('Ocorreu um erro. Por favor, tente novamente ou nos envie um e-mail.');
    }
  };

  return (
    <>
      <div className="text-center mb-12">
          <Mail className="w-16 h-16 text-[#00D1B2] mx-auto mb-6" />
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Entre em Contato
          </h1>
          <p className="text-lg text-[#AAB2C8] leading-relaxed">
              Dúvidas, sugestões ou problemas? Estamos aqui para ajudar.
          </p>
      </div>
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
        {status !== 'success' ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#AAB2C8] mb-2">Seu Nome</label>
              <input type="text" id="name" name="name" required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7] transition-colors" placeholder="Nome e Sobrenome" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#AAB2C8] mb-2">Seu E-mail</label>
              <input type="email" id="email" name="email" required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7] transition-colors" placeholder="voce@email.com" />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-[#AAB2C8] mb-2">Sua Mensagem</label>
              <textarea id="message" name="message" required rows={5} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7] transition-colors" placeholder="Digite sua dúvida ou sugestão aqui..."></textarea>
            </div>
            <div>
              <button type="submit" disabled={status === 'sending'} className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 text-white ${status === 'sending' ? 'bg-white/20 cursor-not-allowed' : 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105'}`}>
                {status === 'sending' ? (<><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Enviando...</>) : (<>Enviar Mensagem<Send className="w-5 h-5" /></>)}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Obrigado!</h3>
            <p className="text-[#AAB2C8]">{message}</p>
          </div>
        )}
        {status === 'error' && (<p className="text-center text-red-400 mt-4">{message}</p>)}
      </div>
      <div className="text-center mt-12">
          <p className="text-[#AAB2C8]">
              Se preferir, envie um e-mail diretamente para:<br />
              <a href="mailto:contato@qiinovation.com" className="text-[#00D1B2] font-semibold hover:underline">
                  contato@qiinovation.com
              </a>
          </p>
      </div>
    </>
  );
}