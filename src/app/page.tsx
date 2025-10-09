"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ArrowRight, Shield, Users, Zap, Check, X, Trophy } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  // --- INÍCIO: LÓGICA DO MODAL ADICIONADA AQUI ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const router = useRouter();

  const handleProceedToQuiz = () => {
    if (termsAccepted && privacyAccepted) {
      router.push('/quiz');
    }
  };
  // --- FIM: LÓGICA DO MODAL ---

  const faqItems = [
    {
      question: "Este teste tem validade clínica?",
      answer: "Não, este é um teste recreativo inspirado em avaliações cognitivas. Para avaliação clínica, procure um profissional habilitado."
    },
    {
      question: "Quanto tempo leva para completar?",
      answer: "Em média 12 minutos. São 35 perguntas divididas em 7 categorias, com tempo limitado por bloco."
    },
    {
      question: "O que eu recebo no relatório completo?",
      answer: "Você recebe seu QI estimado, um gráfico detalhado com sua pontuação em 7 áreas cognitivas, insights sobre seus pontos fortes e dicas de como aprimorar suas habilidades."
    },
    {
      question: "Meus dados ficam seguros?",
      answer: "Sim! Guardamos apenas dados necessários ao funcionamento. Não coletamos informações pessoais sensíveis."
    },
    {
      question: "Meus resultados ficam salvos para eu ver depois?",
      answer: "Sim! Você poderá acessar seu histórico de resultados a qualquer momento. Basta usar o mesmo e-mail para solicitar um link de acesso seguro à sua página pessoal de resultados."
    }
  ];

  return (
    <div className="min-h-screen bg-[#0F1222]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#6C5CE7]/20 via-transparent to-[#00D1B2]/20"></div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-3 rounded-2xl">
                <Brain className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
              <span className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] bg-clip-text text-transparent">
                Descubra seu QI
              </span>
              <br />
              <span className="text-white">(de brincadeira)</span>
              <br />
              <span className="text-2xl sm:text-3xl lg:text-4xl text-[#AAB2C8]">em 12 minutos</span>
            </h1>
            
            <p className="text-xl text-[#AAB2C8] mb-8 max-w-3xl mx-auto leading-relaxed">
              35 perguntas rápidas em lógica, padrões, números, vocabulário e mais. 
              <br className="hidden sm:block" />
              <span className="text-[#00D1B2] font-semibold">Resultado só após Pix.</span>
            </p>
            
            {/* --- BOTÃO "COMEÇAR AGORA" MODIFICADO --- */}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-[#6C5CE7]/25"
            >
              Começar agora
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <div className="flex flex-wrap items-center justify-center gap-6 mt-12">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <Users className="w-4 h-4 text-[#00D1B2]" />
                <span className="text-sm text-[#AAB2C8]">+60 mil resultados gerados</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <Zap className="w-4 h-4 text-[#6C5CE7]" />
                <span className="text-sm text-[#AAB2C8]">Rápido</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <Shield className="w-4 h-4 text-[#00D1B2]" />
                <span className="text-sm text-[#AAB2C8]">Mobile-first</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- CÓDIGO DO MODAL ADICIONADO --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1C1F3A] border border-white/10 rounded-3xl p-8 max-w-md w-full text-white">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Antes de começar
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#AAB2C8] hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-[#AAB2C8] mb-6">
              Para continuar, você precisa ler e aceitar nossos Termos de Uso e Política de Privacidade.
            </p>
            
            <div className="space-y-4 mb-8">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={termsAccepted}
                  onChange={() => setTermsAccepted(!termsAccepted)}
                  className="w-5 h-5 accent-[#00D1B2] bg-transparent border-2"
                />
                <span className="text-[#AAB2C8]">
                  Eu li e aceito os{' '}
                  <Link href="/termos" target="_blank" className="text-[#00D1B2] hover:underline">
                    Termos de Uso
                  </Link>
                </span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={privacyAccepted}
                  onChange={() => setPrivacyAccepted(!privacyAccepted)}
                  className="w-5 h-5 accent-[#00D1B2]"
                />
                <span className="text-[#AAB2C8]">
                  Eu li e aceito a{' '}
                  <Link href="/privacidade" target="_blank" className="text-[#00D1B2] hover:underline">
                    Política de Privacidade
                  </Link>
                </span>
              </label>
            </div>
            
            <button
              onClick={handleProceedToQuiz}
              disabled={!termsAccepted || !privacyAccepted}
              className={`w-full flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 ${
                (termsAccepted && privacyAccepted)
                  ? 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white hover:scale-105'
                  : 'bg-white/10 text-[#AAB2C8]/50 cursor-not-allowed'
              }`}
            >
              Prosseguir para o Teste
              <Check className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Como Funciona */}
      <section className="py-20 bg-gradient-to-b from-transparent to-black/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Como funciona
            </h2>
            <p className="text-[#AAB2C8] text-lg">Simples, rápido e divertido</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 text-center hover:bg-white/10 transition-all duration-300">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>1. Responda</h3>
              <p className="text-[#AAB2C8] leading-relaxed">Questões de lógica, padrões, números e linguagem. 35 perguntas divididas em 7 categorias.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 text-center hover:bg-white/10 transition-all duration-300">
              <div className="bg-gradient-to-r from-[#00D1B2] to-[#6C5CE7] w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4 ...">
                2. Desbloqueie seu Relatório
              </h3>
              <p className="text-[#AAB2C8] leading-relaxed">
                Após o teste, você terá a opção de acessar sua análise detalhada 
                e descobrir seus pontos fortes.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 text-center hover:bg-white/10 transition-all duration-300">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>3. Veja seu resultado</h3>
              <p className="text-[#AAB2C8] leading-relaxed">QI estimado + percentil + pontos fortes. Descubra suas habilidades cognitivas.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>Perguntas frequentes</h2>
            <p className="text-[#AAB2C8] text-lg">Tire suas dúvidas</p>
          </div>
          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <span className="font-semibold text-white">{item.question}</span>
                  <div className={`transform transition-transform ${faqOpen === index ? 'rotate-180' : ''}`}>
                    <ArrowRight className="w-5 h-5 text-[#6C5CE7] rotate-90" />
                  </div>
                </button>
                {faqOpen === index && (
                  <div className="px-6 pb-4">
                    <p className="text-[#AAB2C8] leading-relaxed">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-r from-[#6C5CE7]/10 to-[#00D1B2]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Pronto para descobrir seu QI?
          </h2>
          <p className="text-[#AAB2C8] text-lg mb-8">
            Junte-se a milhares de pessoas que já fizeram o teste
          </p>
          {/* --- BOTÃO "COMEÇAR TESTE AGORA" MODIFICADO --- */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-3 bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-[#6C5CE7]/25"
          >
            Começar teste agora
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-black/20 border-t border-white/10 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-6 md:mb-0">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>QI Inovation</span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#AAB2C8]">
              <Link href="/meus-resultados" className="hover:text-[#00D1B2] transition-colors font-semibold">
                Meus Resultados
              </Link>
              <Link href="/termos" className="hover:text-[#00D1B2] transition-colors">Termos de Uso</Link>
              <Link href="/privacidade" className="hover:text-[#00D1B2] transition-colors">Privacidade</Link>
              <Link href="/contato" className="hover:text-[#00D1B2] transition-colors">Contato</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/10 text-center">
            <p className="text-sm text-[#AAB2C8] leading-relaxed">
              Este é um teste recreativo inspirado em avaliações cognitivas. Não substitui testes psicológicos padronizados. Para avaliação clínica, procure um profissional habilitado.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}