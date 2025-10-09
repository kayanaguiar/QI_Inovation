"use client";

import { Brain, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function TermosPage() {
  // Estado para armazenar o preço buscado da API
  const [price, setPrice] = useState('...'); // Começa com um placeholder

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/get-config');
        const data = await response.json();
        if (response.ok) {
          // Formata o preço no padrão BRL (Ex: R$ 9,90)
          const formattedPrice = data.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
          setPrice(formattedPrice);
        } else {
          setPrice('R$ 9,90'); // Valor padrão em caso de erro na API
        }
      } catch (error) {
        console.error("Erro ao buscar preço:", error);
        setPrice('R$ 9,90'); // Valor padrão em caso de erro de rede
      }
    };
    fetchConfig();
  }, []); // O array vazio [] garante que a busca só aconteça uma vez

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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 sm:p-12">
          <h1 className="text-4xl font-bold text-white mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Termos de Uso
          </h1>
          
          <div className="prose prose-invert max-w-none">
            <div className="space-y-8 text-[#AAB2C8] leading-relaxed">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">1. Natureza do Teste</h2>
                <p>
                  O QI Inovation oferece um teste recreativo inspirado em avaliações cognitivas padronizadas. 
                  Este teste NÃO possui validade clínica ou científica e destina-se exclusively ao entretenimento 
                  e autoconhecimento informal.
                </p>
                <p>
                  Os resultados não devem ser utilizados para fins diagnósticos, educacionais, profissionais ou 
                  qualquer outra finalidade que requeira avaliação psicológica formal.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">2. Uso do Serviço</h2>
                <p>
                  Ao utilizar nosso serviço, você concorda em:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Usar o teste apenas para fins recreativos</li>
                  <li>Não compartilhar ou reproduzir as perguntas do teste</li>
                  <li>Não tentar burlar ou manipular o sistema de avaliação</li>
                  <li>Fornecer informações verdadeiras quando solicitado</li>
                </ul>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">3. Pagamentos e Reembolsos</h2>
                <p>
                  O acesso aos resultados detalhados requer pagamento via PIX no valor de <strong className="text-white">{price}</strong>. 
                  O pagamento é processado de forma segura através de provedores certificados.
                </p>
                <p>
                  Reembolsos são oferecidos apenas em casos de:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Pagamento duplicado acidental</li>
                  <li>Falha técnica que impeça o acesso aos resultados</li>
                  <li>Cobrança indevida comprovada</li>
                </ul>
                <p>
                  Solicitações de reembolso devem ser feitas em até 7 dias através do nosso canal de contato.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Limitação de Responsabilidade</h2>
                <p>
                  O QI Inovation não se responsabiliza por:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Decisões tomadas com base nos resultados do teste</li>
                  <li>Interpretações inadequadas dos resultados</li>
                  <li>Danos diretos ou indiretos decorrentes do uso do serviço</li>
                  <li>Interrupções temporárias do serviço</li>
                </ul>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">5. Propriedade Intelectual</h2>
                <p>
                  Todo o conteúdo do QI Inovation, incluindo perguntas, algoritmos de avaliação, 
                  design e textos, são protegidos por direitos autorais e propriedade intelectual.
                </p>
                <p>
                  É proibida a reprodução, distribuição ou uso comercial de qualquer parte do conteúdo 
                  sem autorização expressa.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">6. Modificações</h2>
                <p>
                  Reservamo-nos o direito de modificar estes termos a qualquer momento. 
                  Alterações significativas serão comunicadas através do site.
                </p>
                <p>
                  O uso continuado do serviço após modificações constitui aceitação dos novos termos.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">7. Contato</h2>
                <p>
                  Para dúvidas sobre estes termos ou nosso serviço, entre em contato através da 
                  página de contato ou pelo e-mail: contato@qiinovation.com
                </p>
              </section>
              
              <div className="mt-12 pt-8 border-t border-white/10 text-center">
                <p className="text-sm text-[#AAB2C8]">
                  Última atualização: {new Date().toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}