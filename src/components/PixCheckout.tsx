"use client";

import { useState, useEffect } from 'react';
import { Clipboard, CheckCircle, AlertTriangle } from 'lucide-react';

interface PixData {
  paymentId: number;
  qrCode: string;
  qrCodeBase64: string;
}

interface Props {
  amount: number;
  onPaymentConfirmed: () => void;
  userInfo: {
    name: string;
    surname: string;
    email: string;
  };
}

export function PixCheckout({ amount, onPaymentConfirmed, userInfo }: Props) {
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [status, setStatus] = useState<'loading' | 'generated' | 'paid' | 'error'>('loading');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const generatePix = async () => {
      setStatus('loading');
      try {
        const response = await fetch('/api/generate-pix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, ...userInfo }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Não foi possível gerar a cobrança PIX.');
        }
        setPixData(data);
        setStatus('generated');
      } catch (err: unknown) { // CORREÇÃO: 'any' para 'unknown'
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Ocorreu um erro desconhecido');
        }
        setStatus('error');
      }
    };
    // Previne a geração de PIX com valor zero ou negativo
    if (amount > 0) {
      generatePix();
    }
  }, [amount, userInfo]);

  useEffect(() => {
    if (status !== 'generated' || !pixData?.paymentId) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/check-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paymentId: pixData.paymentId })
        });
        const data = await response.json();
        
        if (data.status === 'approved') {
          setStatus('paid');
          clearInterval(interval);
          onPaymentConfirmed();
        }
      } catch (err) {
        console.error("Erro ao verificar pagamento:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [status, pixData, onPaymentConfirmed]);

  const copyToClipboard = () => {
    if (pixData?.qrCode) {
      navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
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

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 text-center">
      <h3 className="text-xl font-bold text-white mb-4">Pague com PIX para liberar seu resultado</h3>
      {pixData && (
        <>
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