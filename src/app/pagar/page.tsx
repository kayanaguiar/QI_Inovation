"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ArrowLeft, User, ArrowRight, AlertTriangle, PartyPopper } from 'lucide-react';
import { PixCheckout } from '@/components/PixCheckout';
import { IMaskInput } from 'react-imask';

interface Config {
  price: number;
  isPromoActive: boolean;
}

export default function PagarPage() {
  const router = useRouter();
  const [hasResults, setHasResults] = useState(false);
  const [quizId, setQuizId] = useState<string>('');
  const [config, setConfig] = useState<Config | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [formStep, setFormStep] = useState<'form' | 'payment'>('form');
  const [formData, setFormData] = useState({ name: '', surname: '', phone: '', email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Verifica se já pagou quando o app volta ao foco (ex: usuário pagou e voltou)
  useEffect(() => {
    const checkPaymentOnFocus = async () => {
      const results = localStorage.getItem('quizResults');
      if (!results) return;

      const parsedResults = JSON.parse(results);
      if (parsedResults.paid) return;

      try {
        const response = await fetch('/api/check-payment-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizId: parsedResults.id }),
        });
        const data = await response.json();

        if (data.paid) {
          localStorage.removeItem('quizResults');
          localStorage.removeItem('quizPixData');
          localStorage.removeItem('quizFormCompleted');
          router.push(`/resultado/${parsedResults.id}?compra=true`);
        }
      } catch (error) {
        console.error('Erro ao verificar pagamento no foco:', error);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkPaymentOnFocus();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [router]);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/get-config');
        const data = await response.json();
        if (!response.ok) throw new Error('Falha ao buscar config');
        setConfig(data);
      } catch (error) {
        console.error(error);
        setConfig({ price: Number(process.env.NEXT_PUBLIC_APP_PRICE) || 2, isPromoActive: false });
      } finally {
        setConfigLoading(false);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const checkResultsAndPayment = async () => {
      const results = localStorage.getItem('quizResults');
      if (!results) {
        router.push('/quiz');
        return;
      }
      const parsedResults = JSON.parse(results);

      // Se já marcou como pago localmente, redireciona
      if (parsedResults.paid) {
        router.push(`/resultado/${parsedResults.id}`);
        return;
      }

      // Verifica no servidor se o pagamento já foi confirmado (ex: via webhook)
      try {
        const response = await fetch('/api/check-payment-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizId: parsedResults.id }),
        });
        const data = await response.json();

        if (data.paid) {
          // Pagamento confirmado via webhook, limpa localStorage e redireciona
          localStorage.removeItem('quizResults');
          localStorage.removeItem('quizPixData');
          localStorage.removeItem('quizFormCompleted');
          router.push(`/resultado/${parsedResults.id}?compra=true`);
          return;
        }
      } catch (error) {
        console.error('Erro ao verificar status do pagamento:', error);
      }

      // Se já preencheu o formulário DESTE QUIZ, carrega os dados e vai direto pro pagamento
      const formCompletedForQuiz = localStorage.getItem('quizFormCompleted');
      const isFormCompletedForThisQuiz = formCompletedForQuiz === parsedResults.id;

      if (isFormCompletedForThisQuiz && parsedResults.userInfo?.email) {
        setFormData({
          name: parsedResults.userInfo.name || '',
          surname: parsedResults.userInfo.surname || '',
          email: parsedResults.userInfo.email || '',
          phone: parsedResults.userInfo.phone || '',
        });
        setFormStep('payment');
      }

      setQuizId(parsedResults.id);
      setHasResults(true);
    };

    checkResultsAndPayment();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handler específico para o IMaskInput (telefone)
  const handlePhoneAccept = (value: string) => {
    // O IMaskInput já retorna o valor sem máscara quando usamos unmask
    const onlyDigits = value.replace(/\D/g, '');
    setFormData(prev => ({ ...prev, phone: onlyDigits }));
  };
  
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setIsSubmitting(true);
    setFormError('');
    const resultsJSON = localStorage.getItem('quizResults');
    if (!resultsJSON) {
      setFormError('Resultados do quiz não encontrados.');
      setIsSubmitting(false);
      return;
    }

    // CORREÇÃO 1: 'let' trocado por 'const'
    const quizResults = JSON.parse(resultsJSON);
    delete quizResults.price; 
    const payload = { ...quizResults, userInfo: formData, price: config.price };
    
    try {
      const response = await fetch('/api/save-result', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Falha ao salvar os dados.');
      localStorage.setItem('quizResults', JSON.stringify(payload));
      localStorage.setItem('quizFormCompleted', payload.id);
      setFormStep('payment');
    } catch (error: unknown) { // CORREÇÃO 2: 'any' trocado por 'unknown'
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError('Ocorreu um erro ao salvar seus dados.');
      }
      console.error('Erro no envio do formulário:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentConfirmed = async () => {
    const resultsJSON = localStorage.getItem('quizResults');
    if (resultsJSON) {
      const parsedResults = JSON.parse(resultsJSON);
      parsedResults.paid = true;
      localStorage.setItem('quizResults', JSON.stringify(parsedResults));

      // Retry com backoff exponencial para garantir que o status seja atualizado
      const maxRetries = 3;
      let success = false;

      for (let attempt = 0; attempt < maxRetries && !success; attempt++) {
        try {
          const response = await fetch('/api/update-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quizId: parsedResults.id }),
          });
          if (response.ok) {
            success = true;
          } else {
            throw new Error('Falha na resposta');
          }
        } catch (error) {
          console.error(`Tentativa ${attempt + 1} falhou:`, error);
          if (attempt < maxRetries - 1) {
            // Espera 1s, 2s, 4s entre tentativas
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
          }
        }
      }

      // Limpar dados sensíveis do localStorage após pagamento
      localStorage.removeItem('quizResults');
      localStorage.removeItem('quizPixData');
      localStorage.removeItem('quizFormCompleted');

      router.push(`/resultado/${parsedResults.id}?compra=true`);
    } else {
      router.push('/');
    }
  };

  const handleConfirmExit = () => {
    localStorage.removeItem('quizResults');
    localStorage.removeItem('quizPixData');
    localStorage.removeItem('quizFormCompleted');
    localStorage.removeItem('quizProgress');
    localStorage.removeItem('quizQuestions');
    router.push('/');
  };
  
  if (configLoading || !hasResults) {
    return (
      <div className="min-h-screen bg-[#0F1222] animate-pulse">
        {/* Header Skeleton */}
        <header className="border-b border-white/10 bg-black/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl"></div>
                <div className="h-6 w-28 bg-white/10 rounded"></div>
              </div>
              <div className="h-5 w-24 bg-white/10 rounded hidden sm:block"></div>
            </div>
          </div>
        </header>

        {/* Main Content Skeleton */}
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Icon */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-6"></div>
            {/* Title */}
            <div className="h-10 w-72 bg-white/10 rounded mx-auto mb-4"></div>
            {/* Description */}
            <div className="h-5 w-96 max-w-full bg-white/10 rounded mx-auto"></div>
          </div>

          {/* Form Card Skeleton */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
            <div className="space-y-6">
              {/* Name and Surname fields */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <div className="h-4 w-12 bg-white/10 rounded mb-2"></div>
                  <div className="h-12 bg-white/10 rounded-xl"></div>
                </div>
                <div>
                  <div className="h-4 w-20 bg-white/10 rounded mb-2"></div>
                  <div className="h-12 bg-white/10 rounded-xl"></div>
                </div>
              </div>
              {/* Email field */}
              <div>
                <div className="h-4 w-14 bg-white/10 rounded mb-2"></div>
                <div className="h-12 bg-white/10 rounded-xl"></div>
              </div>
              {/* Phone field */}
              <div>
                <div className="h-4 w-32 bg-white/10 rounded mb-2"></div>
                <div className="h-12 bg-white/10 rounded-xl"></div>
              </div>
              {/* Button */}
              <div className="h-14 bg-white/10 rounded-2xl mt-4"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1222]">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => setShowExitConfirm(true)} className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl"><Brain className="w-6 h-6 text-white" /></div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>QI Inovation</span>
            </button>
            <button onClick={() => setShowExitConfirm(true)} className="flex items-center gap-2 text-[#AAB2C8] hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Voltar ao Início</span>
            </button>
          </div>
        </div>
      </header>
      
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {formStep === 'form' ? (
          <>
            {config?.isPromoActive && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 p-4 rounded-2xl text-center mb-8 flex items-center justify-center gap-3">
                <PartyPopper className="w-5 h-5" /><span className="font-semibold">Modo Promoção Ativado!</span>
              </div>
            )}
            <div className="text-center mb-12">
              <User className="w-16 h-16 text-[#00D1B2] mx-auto mb-6" />
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">Só mais um passo</h1>
              <p className="text-lg text-[#AAB2C8] leading-relaxed">Preencha seus dados para salvar e receber o resultado.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-[#AAB2C8] mb-2">Nome</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" />
                  </div>
                  <div>
                    <label htmlFor="surname" className="block text-sm font-medium text-[#AAB2C8] mb-2">Sobrenome</label>
                    <input type="text" id="surname" name="surname" value={formData.surname} onChange={handleInputChange} required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#AAB2C8] mb-2">E-mail</label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" placeholder="voce@email.com" />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-[#AAB2C8] mb-2">Telefone (WhatsApp)</label>
                  <IMaskInput mask="(00) 00000-0000" id="phone" name="phone" onAccept={handlePhoneAccept} required className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]" placeholder="(99) 99999-9999" />
                </div>
                <div>
                  <button type="submit" disabled={isSubmitting} className="w-full mt-4 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105">
                    {isSubmitting ? 'Salvando...' : 'Continuar para Pagamento'}
                    {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                  </button>
                </div>
                {formError && (<p className="text-center text-red-400 mt-4">{formError}</p>)}
              </form>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">Parabéns! 🎉</h1>
              <p className="text-xl text-white font-bold mb-2">Valor a pagar: {config?.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
              <p className="text-lg text-[#AAB2C8] leading-relaxed mt-2">Finalize o pagamento PIX para ver seu resultado.</p>
            </div>
            <PixCheckout
              amount={config?.price || 0}
              onPaymentConfirmed={handlePaymentConfirmed}
              userInfo={formData}
              quizId={quizId}
            />
          </>
        )}
      </main>
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0F1222] border border-white/10 rounded-3xl p-8 max-w-md w-full">
            <div className="text-center">
              <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">Tem certeza?</h3>
              <p className="text-[#AAB2C8] mb-8">Se você voltar agora, seu resultado calculado será perdido e você precisará refazer o teste.</p>
              <div className="flex gap-4">
                <button onClick={() => setShowExitConfirm(false)} className="flex-1 bg-white/10 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-white/20">Cancelar</button>
                <button onClick={handleConfirmExit} className="flex-1 bg-red-500 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-red-600">Sair Mesmo Assim</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}