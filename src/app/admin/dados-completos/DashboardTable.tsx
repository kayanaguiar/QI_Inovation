"use client";

import { useEffect, useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Search, Check, X, AlertTriangle, Calendar } from 'lucide-react';

type Result = Record<string, string>;

// Colunas que não devem aparecer na tabela
const HIDDEN_COLUMNS = ['Data_ISO'];

// Itens por página
const ITEMS_PER_PAGE = 15;

// Componente Modal de Confirmação
function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  isLoading
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isLoading: boolean;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-[#1C1F3A] border border-white/10 rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#AAB2C8] hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="bg-yellow-500/20 p-2 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-yellow-400" />
          </div>
          <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>

        <p className="text-[#AAB2C8] mb-6">{message}</p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Processando...
              </>
            ) : (
              'Confirmar'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isPaid = status === 'PAGO';
  const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
  const colorClasses = isPaid ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400";
  const text = isPaid ? 'Pago' : 'Pendente';

  return (
    <span className={`${baseClasses} ${colorClasses}`}>
      {text}
    </span>
  );
}

export default function DashboardTable() {
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' }>({ key: 'Data_ISO', direction: 'descending' });

  // Filtros e busca
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PAGO' | 'PENDENTE'>('all');
  const [periodFilter, setPeriodFilter] = useState<'all' | '7d' | '30d' | '90d' | 'custom'>('all');
  const [customDateStart, setCustomDateStart] = useState('');
  const [customDateEnd, setCustomDateEnd] = useState('');

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);

  // Estado para ação de marcar como pago
  const [markingAsPaid, setMarkingAsPaid] = useState<string | null>(null);

  // Estado para o modal de confirmação
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; quizId: string; userName: string }>({
    isOpen: false,
    quizId: '',
    userName: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido');
      }
      setStatus('error');
    }
  };

  // Filtragem
  const filteredResults = useMemo(() => {
    let filtered = [...results];

    // Filtro de busca (nome ou email)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        (r.Nome?.toLowerCase().includes(term)) ||
        (r.Sobrenome?.toLowerCase().includes(term)) ||
        (r.Email?.toLowerCase().includes(term))
      );
    }

    // Filtro de status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.Status === statusFilter);
    }

    // Filtro de período
    if (periodFilter === 'custom') {
      if (customDateStart) {
        const startDate = new Date(customDateStart);
        startDate.setHours(0, 0, 0, 0);
        filtered = filtered.filter(r => new Date(r.Data_ISO) >= startDate);
      }
      if (customDateEnd) {
        const endDate = new Date(customDateEnd);
        endDate.setHours(23, 59, 59, 999);
        filtered = filtered.filter(r => new Date(r.Data_ISO) <= endDate);
      }
    } else if (periodFilter !== 'all') {
      const now = new Date();
      const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
      const days = daysMap[periodFilter as '7d' | '30d' | '90d'];
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(r => new Date(r.Data_ISO) >= cutoff);
    }

    return filtered;
  }, [results, searchTerm, statusFilter, periodFilter, customDateStart, customDateEnd]);

  // Ordenação
  const sortedResults = useMemo(() => {
    const sortableItems = [...filteredResults];
    sortableItems.sort((a, b) => {
      let aVal = a[sortConfig.key] ?? '';
      let bVal = b[sortConfig.key] ?? '';

      // Para datas, comparar como Date
      if (sortConfig.key === 'Data_ISO' || sortConfig.key === 'Data') {
        const dateA = new Date(a.Data_ISO || '').getTime();
        const dateB = new Date(b.Data_ISO || '').getTime();
        return sortConfig.direction === 'ascending' ? dateA - dateB : dateB - dateA;
      }

      // Para valores numéricos ou com %, extrair número
      if (typeof aVal === 'string' && aVal.includes('%')) {
        aVal = aVal.replace('%', '');
        bVal = (bVal as string).replace('%', '');
      }

      if (aVal < bVal) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (aVal > bVal) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
    return sortableItems;
  }, [filteredResults, sortConfig]);

  // Paginação
  const totalPages = Math.ceil(sortedResults.length / ITEMS_PER_PAGE);
  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedResults.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedResults, currentPage]);

  // Reset página quando filtros mudam
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, periodFilter, customDateStart, customDateEnd]);

  const requestSort = (key: string) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Abre o modal de confirmação
  const openConfirmModal = (quizId: string, userName: string) => {
    setConfirmModal({ isOpen: true, quizId, userName });
  };

  // Fecha o modal
  const closeConfirmModal = () => {
    setConfirmModal({ isOpen: false, quizId: '', userName: '' });
  };

  // Executa a ação de marcar como pago
  const handleConfirmMarkAsPaid = async () => {
    const { quizId } = confirmModal;
    setMarkingAsPaid(quizId);
    try {
      const response = await fetch('/api/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizId }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Falha ao atualizar status.');
      }
      // Atualiza a lista
      await fetchData();
      closeConfirmModal();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao marcar como pago');
    } finally {
      setMarkingAsPaid(null);
    }
  };

  if (status === 'loading') {
    return <p className="text-[#AAB2C8] animate-pulse">Carregando dados...</p>;
  }

  if (status === 'error') {
    return <p className="text-red-400">Erro: {error}</p>;
  }

  // Filtrar colunas ocultas
  const headers = results.length > 0
    ? Object.keys(results[0]).filter(h => !HIDDEN_COLUMNS.includes(h))
    : [];

  // Adicionar coluna de ações
  const headersWithActions = [...headers, 'Ações'];

  return (
    <div className="space-y-4">
      {/* Barra de filtros */}
      <div className="flex flex-wrap gap-4 bg-white/5 border border-white/10 rounded-xl p-4">
        {/* Busca */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#AAB2C8]" />
          <input
            type="text"
            placeholder="Buscar por nome ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7]"
          />
        </div>

        {/* Filtro de status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'PAGO' | 'PENDENTE')}
          className="bg-[#1C1F3A] border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#6C5CE7]"
        >
          <option value="all" className="bg-[#1C1F3A] text-white">Todos os Status</option>
          <option value="PAGO" className="bg-[#1C1F3A] text-white">Pago</option>
          <option value="PENDENTE" className="bg-[#1C1F3A] text-white">Pendente</option>
        </select>

        {/* Filtro de período */}
        <select
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value as 'all' | '7d' | '30d' | '90d' | 'custom')}
          className="bg-[#1C1F3A] border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#6C5CE7]"
        >
          <option value="all" className="bg-[#1C1F3A] text-white">Todo o período</option>
          <option value="7d" className="bg-[#1C1F3A] text-white">Últimos 7 dias</option>
          <option value="30d" className="bg-[#1C1F3A] text-white">Últimos 30 dias</option>
          <option value="90d" className="bg-[#1C1F3A] text-white">Últimos 90 dias</option>
          <option value="custom" className="bg-[#1C1F3A] text-white">Personalizado</option>
        </select>

        {/* Campos de data customizada */}
        {periodFilter === 'custom' && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#AAB2C8]" />
            <input
              type="date"
              value={customDateStart}
              onChange={(e) => setCustomDateStart(e.target.value)}
              className="bg-[#1C1F3A] border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#6C5CE7] text-sm"
              placeholder="Data inicial"
            />
            <span className="text-[#AAB2C8]">até</span>
            <input
              type="date"
              value={customDateEnd}
              onChange={(e) => setCustomDateEnd(e.target.value)}
              className="bg-[#1C1F3A] border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#6C5CE7] text-sm"
              placeholder="Data final"
            />
          </div>
        )}

        {/* Contador de resultados */}
        <div className="flex items-center text-[#AAB2C8] text-sm">
          {filteredResults.length} resultado(s)
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto bg-white/5 border border-white/10 rounded-2xl">
        <table className="w-full text-sm text-left text-[#AAB2C8]">
          <thead className="text-xs text-white uppercase bg-white/5">
            <tr>
              {headersWithActions.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-6 py-3 ${header !== 'Ações' ? 'cursor-pointer hover:bg-white/10' : ''}`}
                  onClick={() => header !== 'Ações' && requestSort(header)}
                >
                  <div className="flex items-center gap-1">
                    {header.replace(/_/g, ' ')}
                    {header !== 'Ações' && sortConfig.key === header && (
                      sortConfig.direction === 'ascending'
                        ? <ChevronUp className="w-4 h-4 text-[#00D1B2]" />
                        : <ChevronDown className="w-4 h-4 text-[#00D1B2]" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedResults.map((result, index) => (
              <tr key={`${result.ID_do_Quiz}-${index}`} className="border-b border-white/10 hover:bg-white/5">
                {headers.map((header) => (
                  <td key={header} className="px-6 py-4 whitespace-nowrap">
                    {header === 'Status' ? (
                      <StatusBadge status={result[header]} />
                    ) : (
                      result[header]
                    )}
                  </td>
                ))}
                {/* Coluna de ações */}
                <td className="px-6 py-4 whitespace-nowrap">
                  {result.Status !== 'PAGO' ? (
                    <button
                      onClick={() => openConfirmModal(result.ID_do_Quiz, result.Nome || 'Usuário')}
                      className="flex items-center gap-1 bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-500/30"
                    >
                      <Check className="w-3 h-3" />
                      Marcar Pago
                    </button>
                  ) : (
                    <span className="text-[#AAB2C8]/50 text-xs">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-[#AAB2C8] text-sm">
            Página {currentPage} de {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmMarkAsPaid}
        title="Confirmar Pagamento"
        message={`Tem certeza que deseja marcar o resultado de "${confirmModal.userName}" como PAGO? Esta ação enviará um e-mail com o resultado para o usuário.`}
        isLoading={markingAsPaid === confirmModal.quizId}
      />
    </div>
  );
}
