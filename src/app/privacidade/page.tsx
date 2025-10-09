"use client";

import { Brain, ArrowLeft, Shield, Eye, Lock, Database } from 'lucide-react';
import Link from 'next/link';

export default function PrivacidadePage() {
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
          <div className="flex items-center gap-4 mb-8">
            <Shield className="w-12 h-12 text-[#00D1B2]" />
            <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Política de Privacidade
            </h1>
          </div>
          
          <div className="prose prose-invert max-w-none">
            <div className="space-y-8 text-[#AAB2C8] leading-relaxed">
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Eye className="w-6 h-6 text-[#6C5CE7]" />
                  <h2 className="text-2xl font-bold text-white">1. Informações que Coletamos</h2>
                </div>
                <p>
                  O QI Inovation coleta as seguintes informações para o funcionamento do serviço e para garantir seu acesso aos resultados:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Dados de Contato e Identificação:</strong> Nome, sobrenome, e-mail e telefone, fornecidos antes do pagamento para que possamos enviar seu resultado e permitir que você o acesse no futuro.</li>
                  <li><strong>Respostas do teste:</strong> Suas escolhas nas perguntas para calcularmos o seu resultado.</li>
                  <li><strong>Dados de pagamento:</strong> Informações essenciais para o processamento seguro do PIX.</li>
                  <li><strong>Dados técnicos:</strong> Endereço IP, navegador e tipo de dispositivo para garantir a segurança e o bom funcionamento do site.</li>
                </ul>
                <p className="text-[#00D1B2] font-semibold">
                  Coletamos apenas os dados estritamente necessários para a prestação do serviço que você contratou.
                </p>
              </section>
              
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Database className="w-6 h-6 text-[#6C5CE7]" />
                  <h2 className="text-2xl font-bold text-white">2. Como Usamos suas Informações</h2>
                </div>
                <p>
                  Utilizamos os dados coletados exclusivamente para as seguintes finalidades:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Calcular e apresentar seus resultados:</strong> Usamos suas respostas para gerar seu relatório de QI.</li>
                  <li><strong>Enviar seu resultado:</strong> Usamos seu e-mail para enviar uma cópia do seu resultado após o pagamento.</li>
                  <li><strong>Permitir acesso futuro:</strong> Guardamos seu e-mail associado ao resultado para que você possa acessá-lo novamente no futuro através de um link seguro.</li>
                  <li><strong>Processar pagamentos:</strong> Para realizar a cobrança via PIX de forma segura.</li>
                  <li><strong>Melhorar o serviço:</strong> Para gerar estatísticas anônimas e agregadas que nos ajudam a aprimorar nosso teste.</li>
                </ul>
                <p className="text-red-400 font-semibold">
                  NUNCA vendemos, alugamos ou compartilhamos seus dados com terceiros para fins comerciais.
                </p>
              </section>
              
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Lock className="w-6 h-6 text-[#6C5CE7]" />
                  <h2 className="text-2xl font-bold text-white">3. Segurança dos Dados</h2>
                </div>
                <p>
                  Implementamos medidas de segurança rigorosas:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Criptografia:</strong> Todos os dados são criptografados em trânsito e em repouso</li>
                  <li><strong>Servidores seguros:</strong> Hospedagem em provedores certificados com alta segurança</li>
                  <li><strong>Acesso limitado:</strong> Apenas pessoal autorizado tem acesso aos dados</li>
                  <li><strong>Monitoramento:</strong> Sistemas de detecção de tentativas de acesso não autorizado</li>
                  <li><strong>Backups seguros:</strong> Cópias de segurança criptografadas e protegidas</li>
                </ul>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Cookies e Tecnologias Similares</h2>
                <p>
                  Utilizamos cookies essenciais para:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Manter sua sessão durante o teste</li>
                  <li>Lembrar suas preferências de navegação</li>
                  <li>Garantir a segurança do site</li>
                  <li>Analisar o desempenho do site (dados anônimos)</li>
                </ul>
                <p>
                  Você pode desabilitar cookies no seu navegador, mas isso pode afetar o funcionamento do teste.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">5. Retenção de Dados</h2>
                <p>
                  Mantemos seus dados pelo tempo necessário:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Resultados do teste:</strong> 2 anos para permitir acesso futuro</li>
                  <li><strong>Dados de pagamento:</strong> Conforme exigido por lei (5 anos)</li>
                  <li><strong>Logs técnicos:</strong> 90 dias para segurança</li>
                  <li><strong>Newsletter:</strong> Até você cancelar a inscrição</li>
                </ul>
                <p>
                  Após esses períodos, os dados são automaticamente excluídos de forma segura.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">6. Seus Direitos</h2>
                <p>
                  Você tem direito a:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Acesso:</strong> Saber quais dados temos sobre você</li>
                  <li><strong>Correção:</strong> Corrigir dados incorretos</li>
                  <li><strong>Exclusão:</strong> Solicitar a remoção dos seus dados</li>
                  <li><strong>Portabilidade:</strong> Receber seus dados em formato legível</li>
                  <li><strong>Oposição:</strong> Opor-se ao processamento dos seus dados</li>
                </ul>
                <p>
                  Para exercer esses direitos, entre em contato conosco através do e-mail: privacidade@qiinovation.com
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">7. Menores de Idade</h2>
                <p>
                  Nosso serviço é destinado a pessoas com 16 anos ou mais. 
                  Não coletamos intencionalmente dados de menores de 16 anos.
                </p>
                <p>
                  Se você tem entre 16 e 18 anos, recomendamos que faça o teste com supervisão de um responsável.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">8. Alterações nesta Política</h2>
                <p>
                  Podemos atualizar esta política periodicamente. Alterações significativas serão comunicadas 
                  através do site com pelo menos 30 dias de antecedência.
                </p>
                <p>
                  Recomendamos revisar esta página regularmente para se manter informado sobre nossas práticas de privacidade.
                </p>
              </section>
              
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">9. Contato</h2>
                <p>
                  Para dúvidas sobre privacidade ou exercer seus direitos:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>E-mail:</strong> privacidade@qiinovation.com</li>
                  <li><strong>Página de contato:</strong> <Link href="/contato" className="text-[#00D1B2] hover:underline">qiinovation.com/contato</Link></li>
                  <li><strong>Tempo de resposta:</strong> Até 5 dias úteis</li>
                </ul>
              </section>
              
              <div className="mt-12 pt-8 border-t border-white/10">
                <div className="bg-gradient-to-r from-[#6C5CE7]/10 to-[#00D1B2]/10 border border-white/10 rounded-2xl p-6 text-center">
                  <Shield className="w-8 h-8 text-[#00D1B2] mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-white mb-2">Compromisso com sua Privacidade</h3>
                  <p className="text-sm text-[#AAB2C8]">
                    Levamos sua privacidade a sério. Esta política é clara, transparente e está em conformidade 
                    com a LGPD (Lei Geral de Proteção de Dados).
                  </p>
                </div>
                
                <p className="text-sm text-[#AAB2C8] text-center mt-6">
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