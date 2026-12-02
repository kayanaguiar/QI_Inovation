"use client";

import { useState, useEffect, useRef } from 'react';
import { Clipboard, CheckCircle, AlertTriangle } from 'lucide-react';

interface PixData {
  paymentId: number;
  qrCode: string;
  qrCodeBase64: string;
  generatedAt?: number;
  quizId?: string;
}

interface Props {
  amount: number;
  onPaymentConfirmed: () => void;
  userInfo: {
    name: string;
    surname: string;
    email: string;
  };
  quizId: string;
  sessionToken?: string;
}

const PIX_DATA_KEY = 'quizPixData';
const PIX_EXPIRATION_MS = 25 * 60 * 1000; // 25 minutos (PIX expira em 30)

export function PixCheckout({ amount, onPaymentConfirmed, userInfo, quizId, sessionToken }: Props) {
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [status, setStatus] = useState<'loading' | 'generated' | 'paid' | 'error' | 'expired'>('loading');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  // Incrementado em "Gerar novo PIX" para rodar de novo a geração
  const [retryCount, setRetryCount] = useState(0);

  // Ref para evitar chamadas duplicadas
  const isGeneratingRef = useRef(false);
  // Ref para armazenar userInfo sem causar re-render
  const userInfoRef = useRef(userInfo);
  userInfoRef.current = userInfo;

  useEffect(() => {
    const loadOrGeneratePix = async () => {
      // Evitar chamadas duplicadas
      if (isGeneratingRef.current) return;
      isGeneratingRef.current = true;

      setStatus('loading');

      // Verificar se já existe um PIX salvo e válido PARA ESTE QUIZ
      const savedPixData = localStorage.getItem(PIX_DATA_KEY);
      if (savedPixData) {
        const parsed: PixData = JSON.parse(savedPixData);
        const isExpired = parsed.generatedAt && (Date.now() - parsed.generatedAt > PIX_EXPIRATION_MS);
        const isSameQuiz = parsed.quizId === quizId;

        if (!isExpired && parsed.paymentId && parsed.qrCode && isSameQuiz) {
          // Reutilizar PIX existente do mesmo quiz
          setPixData(parsed);
          setStatus('generated');
          isGeneratingRef.current = false;
          return;
        } else {
          // PIX expirado ou de outro quiz, limpar
          localStorage.removeItem(PIX_DATA_KEY);
        }
      }

      // Gerar novo PIX
      try {
        const response = await fetch('/api/generate-pix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // O valor é definido pelo servidor; não é enviado daqui
          body: JSON.stringify({ quizId, sessionToken, ...userInfoRef.current }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Não foi possível gerar a cobrança PIX.');
        }

        // Salvar no localStorage com timestamp e quizId
        const pixDataWithTimestamp: PixData = {
          ...data,
          generatedAt: Date.now(),
          quizId
        };
        localStorage.setItem(PIX_DATA_KEY, JSON.stringify(pixDataWithTimestamp));

        setPixData(pixDataWithTimestamp);
        setStatus('generated');
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Ocorreu um erro desconhecido');
        }
        setStatus('error');
      } finally {
        isGeneratingRef.current = false;
      }
    };

    if (amount > 0 && quizId) {
      loadOrGeneratePix();
    }
  }, [amount, quizId, sessionToken, retryCount]);

  // Timer de contagem regressiva e verificação de expiração
  useEffect(() => {
    if (status !== 'generated' || !pixData?.generatedAt) return;

    const updateTimeLeft = () => {
      const elapsed = Date.now() - pixData.generatedAt!;
      const remaining = PIX_EXPIRATION_MS - elapsed;

      if (remaining <= 0) {
        setStatus('expired');
        localStorage.removeItem(PIX_DATA_KEY);
        return false;
      }

      setTimeLeft(Math.floor(remaining / 1000));
      return true;
    };

    // Atualizar imediatamente
    if (!updateTimeLeft()) return;

    // Atualizar a cada segundo
    const countdownInterval = setInterval(() => {
      if (!updateTimeLeft()) {
        clearInterval(countdownInterval);
      }
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [status, pixData?.generatedAt]);

  // Polling para verificar pagamento
  useEffect(() => {
    if (status !== 'generated' || !pixData?.paymentId) return;

    const interval = setInterval(async () => {
      // Verificar se expirou antes de fazer requisição
      if (pixData.generatedAt && Date.now() - pixData.generatedAt > PIX_EXPIRATION_MS) {
        setStatus('expired');
        localStorage.removeItem(PIX_DATA_KEY);
        clearInterval(interval);
        return;
      }

      try {
        const response = await fetch('/api/check-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paymentId: pixData.paymentId, quizId })
        });
        const data = await response.json();

        if (data.status === 'approved') {
          setStatus('paid');
          clearInterval(interval);
          localStorage.removeItem(PIX_DATA_KEY);
          onPaymentConfirmed();
        }
      } catch (err) {
        console.error("Erro ao verificar pagamento:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [status, pixData, onPaymentConfirmed, quizId]);

  const copyToClipboard = async () => {
    if (!pixData?.qrCode) return;

    try {
      // Tenta usar a API moderna do Clipboard
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(pixData.qrCode);
      } else {
        // Fallback para navegadores móveis antigos
        const textArea = document.createElement('textarea');
        textArea.value = pixData.qrCode;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      // Fallback caso a API Clipboard falhe (comum em alguns navegadores móveis)
      const textArea = document.createElement('textarea');
      textArea.value = pixData.qrCode;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      textArea.style.top = '-9999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        console.error('Falha ao copiar:', err);
      }
      document.body.removeChild(textArea);
    }
  };

  if (status === 'loading') {
    return (
      <div className="text-center p-8 bg-white/5 rounded-3xl border border-white/10">
        <div className="animate-spin w-10 h-10 border-2 border-[#6C5CE7] border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-[#AAB2C8]">Gerando seu PIX seguro...</p>
      </div>
    );
  }
  
  if (status === 'error') {
    return (
      <div className="text-center p-8 bg-red-900/20 border border-red-500/30 rounded-3xl">
        <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-red-400">Erro ao Gerar PIX</h3>
        <p className="text-red-400/80 mt-2">{error}</p>
      </div>
    );
  }
  
  if (status === 'paid') {
    return (
      <div className="text-center p-8 bg-green-900/20 border border-green-500/30 rounded-3xl">
        <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white">Pagamento Aprovado!</h3>
        <p className="text-[#AAB2C8] mt-2 animate-pulse">Redirecionando para seus resultados...</p>
      </div>
    );
  }

  if (status === 'expired') {
    const handleRetry = () => {
      localStorage.removeItem(PIX_DATA_KEY);
      setStatus('loading');
      setPixData(null);
      setTimeLeft(null);
      setRetryCount((n) => n + 1);
    };

    return (
      <div className="text-center p-8 bg-yellow-900/20 border border-yellow-500/30 rounded-3xl">
        <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-yellow-400">PIX Expirado</h3>
        <p className="text-yellow-400/80 mt-2 mb-6">O tempo para pagamento acabou.</p>
        <button
          onClick={handleRetry}
          className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-6 py-3 rounded-xl font-semibold hover:scale-105 transition-transform"
        >
          Gerar Novo PIX
        </button>
      </div>
    );
  }

  // Formatar tempo restante
  const formatTimeLeft = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 text-center">
      <h3 className="text-xl font-bold text-white mb-4">Pague com PIX para liberar seu resultado</h3>
      {timeLeft !== null && (
        <div className={`mb-4 text-sm font-medium ${timeLeft < 120 ? 'text-yellow-400' : 'text-[#AAB2C8]'}`}>
          Expira em: {formatTimeLeft(timeLeft)}
        </div>
      )}
      {pixData && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/jpeg;base64,${pixData.qrCodeBase64}`}
            alt="QR Code PIX"
            className="mx-auto rounded-lg border-4 border-white w-48 h-48"
          />
          <p className="text-sm text-[#AAB2C8] mt-4 mb-6">Ou use o PIX Copia e Cola:</p>
          
          <div className="relative">
            <input
              type="text"
              readOnly
              value={pixData.qrCode}
              className="w-full bg-black/20 border border-white/20 rounded-lg pl-4 pr-12 py-3 text-white text-xs truncate"
            />
          </div>

          <button 
            onClick={copyToClipboard} 
            disabled={copied}
            className={`w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
              copied
                ? 'bg-green-500/20 text-green-400'
                : 'bg-white/10 text-[#AAB2C8] hover:bg-white/20 hover:text-white'
            }`}
          >
            {copied ? (
              <>
                <CheckCircle className="w-5 h-5" />
                PIX Copiado com Sucesso!
              </>
            ) : (
              <>
                <Clipboard className="w-5 h-5" />
                Copiar Chave PIX
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
}