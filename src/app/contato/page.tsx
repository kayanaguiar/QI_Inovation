import type { Metadata } from 'next';
import Link from 'next/link';
import { Brain, ArrowLeft } from 'lucide-react';
import ContactForm from './ContactForm'; // Importa o nosso novo componente de cliente

// Agora o metadata pode ser exportado, pois este arquivo não tem mais "use client"
export const metadata: Metadata = {
  title: 'Contato',
};

export default function ContatoPage() {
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
        <ContactForm />
      </main>
    </div>
  );
}