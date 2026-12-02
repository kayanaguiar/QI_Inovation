"use client";

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, UserCheck, UserX, DollarSign, Clock, TrendingUp, Percent, BrainCircuit, Star, Settings, CheckCircle, AlertTriangle } from 'lucide-react';
import { CATEGORIES } from '@/lib/types';

type Result = Record<string, string>;
interface Config {
  price: number;
  isPromoActive: boolean;
}

// Componente para os cards de estatísticas
function StatCard({ title, value, icon: Icon }: { title: string, value: string | number, icon: React.ElementType }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="flex items-center gap-4">
        <div className="bg-white/10 p-3 rounded-lg">
          <Icon className="w-6 h-6 text-[#AAB2C8]" />
        </div>
        <div>
          <p className="text-sm text-[#AAB2C8]">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}

// Componente para o Formulário de Configurações
function SettingsForm() {
  const [config, setConfig] = useState<Config>({ price: 0, isPromoActive: false });
  const [status, setStatus] = useState<'loading' | 'idle' | 'saving' | 'success' | 'error'>('loading');
  // Mensagem mostrada abaixo do botão; fica visível até o próximo ajuste no formulário
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const formatBRL = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Qualquer mudança no formulário apaga a mensagem anterior
  const updateConfig = (changes: Partial<Config>) => {
    setConfig((prev) => ({ ...prev, ...changes }));
    setFeedback(null);
    if (status === 'success' || status === 'error') setStatus('idle');
  };

  // Busca a configuração atual ao carregar o componente
  useEffect(() => {
    const fetchConfig = async () => {
      setStatus('loading');
      try {
        const response = await fetch('/api/get-config');
        const data = await response.json();
        if (!response.ok) throw new Error('Falha ao buscar configurações');
        setConfig(data);
        setStatus('idle');
      } catch (error) {
        setStatus('error');
        setFeedback({ type: 'error', text: 'Não foi possível carregar as configurações atuais. Recarregue a página.' });
        console.error(error);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(config.price) || config.price < 0.01) {
      setStatus('error');
      setFeedback({ type: 'error', text: 'O preço precisa ser maior que zero.' });
      return;
    }
    setStatus('saving');
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/update-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Falha ao salvar');
      }
      setStatus('success');
      setFeedback({
        type: 'success',
        text: `Salvo! Novo preço: ${formatBRL(config.price)}${config.isPromoActive ? ', com promoção ativada' : ''}. Vale para quem preencher o formulário a partir de agora.`,
      });
    } catch (error) {
      setStatus('error');
      setFeedback({
        type: 'error',
        text: `Não foi possível salvar. ${error instanceof Error ? error.message : 'Tente novamente.'}`,
      });
      console.error(error);
    }
  };

  if (status === 'loading') {
    return <div className="text-center p-6"><p className="text-[#AAB2C8] animate-pulse">Carregando configurações...</p></div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="w-6 h-6 text-[#AAB2C8]" />
        <h3 className="text-xl font-bold text-white">Configurações do Site</h3>
      </div>
      <div>
        <label htmlFor="price" className="block text-sm font-medium text-[#AAB2C8] mb-2">Preço do Teste (R$)</label>
        <input
          type="number"
          id="price"
          step="0.01"
          min="0.01"
          required
          value={config.price}
          onChange={(e) => updateConfig({ price: Number(e.target.value) })}
          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
        />
      </div>
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isPromoActive"
          checked={config.isPromoActive}
          onChange={(e) => updateConfig({ isPromoActive: e.target.checked })}
          className="w-5 h-5 accent-[#00D1B2] rounded"
        />
        <label htmlFor="isPromoActive" className="text-[#AAB2C8] cursor-pointer">Ativar Promoção</label>
      </div>
      <div>
        <button type="submit" disabled={status === 'saving'} className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all duration-300 text-white ${status === 'saving' ? 'bg-white/20' : 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105'}`}>
          {status === 'saving' && <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>}
          {status === 'saving' ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.type === 'success'
            ? <CheckCircle className="w-5 h-5 shrink-0" />
            : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}
    </form>
  );
}

// Componente principal do Dashboard
export default function Dashboard() {
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setStatus('loading');
      try {
        const response = await fetch('/api/admin/get-results');
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Falha ao buscar dados.');
        }
        setResults(data.data);
        setStatus('success');
      } catch (err: unknown) {
        if (err instanceof Error) {
        setError(err.message);}
        setStatus('error');
      }
    };
    fetchData();
  }, []);

  const stats = useMemo(() => {
    if (results.length === 0) {
      return { 
        totalCadastros: 0, pagos: 0, pendentes: 0, valorPago: 'R$ 0,00', valorEmAberto: 'R$ 0,00', 
        taxaConversao: '0%', qiMedio: 0, novosCadastros7d: 0, areaDestaque: 'N/A' 
      };
    }
    const totalCadastros = results.length;
    const paidResults = results.filter(r => r.Status === 'PAGO');
    const pendingResults = results.filter(r => r.Status === 'PAGAMENTO_PENDENTE');
    const pagos = paidResults.length;
    const pendentes = pendingResults.length;
    const valorPago = paidResults.reduce((acc, r) => acc + Number(r.Preco || 0), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const valorEmAberto = pendingResults.reduce((acc, r) => acc + Number(r.Preco || 0), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const taxaConversao = totalCadastros > 0 ? ((pagos / totalCadastros) * 100).toFixed(1) + '%' : '0%';
    const somaQi = paidResults.reduce((acc, r) => acc + Number(r.QI_Estimado || 0), 0);
    const qiMedio = pagos > 0 ? Math.round(somaQi / pagos) : 0;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentEntries = results.filter(r => new Date(r.Data_ISO) >= sevenDaysAgo);
    const uniqueRecentEmails = new Set(recentEntries.map(r => r.Email));
    const novosJogadores7d = uniqueRecentEmails.size;
    // Mapeia as categorias com seus nomes de coluna no formato "Nome (%)"
    const categoryEntries = Object.entries(CATEGORIES);
    const topScoresCount = categoryEntries.reduce((acc, [key]) => ({ ...acc, [key]: 0 }), {} as Record<string, number>);
    paidResults.forEach(result => {
      let bestCategory = '';
      let bestScore = -1;
      categoryEntries.forEach(([key, label]) => {
        // A coluna agora é "Raciocínio Lógico (%)" etc, e o valor é "60%"
        const columnName = `${label} (%)`;
        const scoreStr = result[columnName] || '0%';
        const score = Number(scoreStr.replace('%', ''));
        if (score > bestScore) {
          bestScore = score;
          bestCategory = key;
        }
      });
      if (bestCategory) {
        topScoresCount[bestCategory]++;
      }
    });
    const areaDestaqueEntry = Object.entries(topScoresCount).reduce((a, b) => a[1] > b[1] ? a : b, ['', 0]);
    const areaDestaque = areaDestaqueEntry[1] > 0 ? CATEGORIES[areaDestaqueEntry[0] as keyof typeof CATEGORIES] : 'N/A';
    
    return {
      totalCadastros, pagos, pendentes, valorPago, valorEmAberto,
      taxaConversao, qiMedio, novosJogadores7d, areaDestaque
    };
  }, [results]);

  const chartData = [
    { name: 'Pagos', valor: stats.pagos, fill: '#00D1B2' },
    { name: 'Pendentes', valor: stats.pendentes, fill: '#FFD166' },
  ];

  // Dados para o gráfico de vendas por dia (últimos 14 dias)
  const salesByDayData = useMemo(() => {
    if (results.length === 0) return [];

    const days = 14;
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    // Cria um mapa com os últimos 14 dias
    const dayMap: Record<string, { date: string, vendas: number, valor: number }> = {};
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      const label = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      dayMap[key] = { date: label, vendas: 0, valor: 0 };
    }

    // Conta vendas pagas por dia
    results.forEach(r => {
      if (r.Status === 'PAGO' && r.Data_ISO) {
        const dateKey = new Date(r.Data_ISO).toISOString().split('T')[0];
        if (dayMap[dateKey]) {
          dayMap[dateKey].vendas += 1;
          dayMap[dateKey].valor += Number(r.Preco || 0);
        }
      }
    });

    return Object.values(dayMap);
  }, [results]);

  if (status === 'loading') {
    return (
        <div className="text-center">
            <div className="animate-spin w-10 h-10 border-2 border-[#6C5CE7] border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-[#AAB2C8]">Carregando dados do dashboard...</p>
        </div>
    );
  }

  if (status === 'error') {
    return <p className="text-red-400 text-center">Erro ao carregar dados: {error}</p>;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total de Jogos" value={stats.totalCadastros} icon={Users} />
        <StatCard title="Jogos Pagos" value={stats.pagos} icon={UserCheck} />
        <StatCard title="Pagamentos Pendentes" value={stats.pendentes} icon={UserX} />
        <StatCard title="Valor Total Pago" value={stats.valorPago} icon={DollarSign} />
        <StatCard title="Valor em Aberto" value={stats.valorEmAberto} icon={Clock} />
        <StatCard title="Taxa de Conversão" value={stats.taxaConversao} icon={Percent} />
        <StatCard title="Novos Jogadores (7d)" value={stats.novosJogadores7d || 0} icon={TrendingUp} />
        <StatCard title="QI Médio (Pagantes)" value={stats.qiMedio} icon={BrainCircuit} />
        <StatCard title="Área de Destaque Geral" value={stats.areaDestaque} icon={Star} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Visão Geral: Pagos vs. Pendentes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
              <XAxis dataKey="name" stroke="#AAB2C8" />
              <YAxis stroke="#AAB2C8" />
              <Tooltip
                cursor={{fill: 'rgba(255, 255, 255, 0.1)'}}
                contentStyle={{
                  background: '#1C1F3A',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '1rem',
                }}
              />
              <Bar dataKey="valor" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <SettingsForm />
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-center items-center">
                <h3 className="text-lg font-bold text-white mb-4">Dados Detalhados</h3>
                <p className="text-[#AAB2C8] text-center mb-6">Acesse a tabela completa com todos os registros para uma análise aprofundada.</p>
                <Link
                href="/admin/dados-completos"
                className="w-full text-center bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-6 py-3 rounded-xl font-semibold hover:scale-105 transition-all duration-300"
                >
                Ver Tabela Completa
                </Link>
            </div>
        </div>
      </div>

      {/* Gráfico de Vendas por Dia */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Vendas por Dia (Últimos 14 dias)</h3>
        {salesByDayData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-[#AAB2C8]">
            <div className="animate-spin w-8 h-8 border-2 border-[#6C5CE7] border-t-transparent rounded-full mb-4"></div>
            <p>Carregando dados do gráfico...</p>
          </div>
        ) : salesByDayData.every(d => d.vendas === 0) ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-[#AAB2C8]">
            <TrendingUp className="w-12 h-12 mb-4 opacity-50" />
            <p>Nenhuma venda nos últimos 14 dias</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesByDayData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
              <XAxis dataKey="date" stroke="#AAB2C8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#AAB2C8" allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: '#1C1F3A',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '1rem',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'vendas') return [value, 'Vendas'];
                  if (name === 'valor') return [value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 'Valor'];
                  return [value, name];
                }}
              />
              <Line
                type="monotone"
                dataKey="vendas"
                stroke="#00D1B2"
                strokeWidth={2}
                dot={{ fill: '#00D1B2', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#00D1B2' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}