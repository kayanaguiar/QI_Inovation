"use client";

import { useEffect, useState, useMemo } from 'react';

type Result = Record<string, string>;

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
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/admin/get-results');
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Falha ao buscar dados.');
        }
        setResults(data.data);
        setStatus('success');
      } catch (err: unknown) { // CORREÇÃO de tipo
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('Ocorreu um erro desconhecido');
        }
        setStatus('error');
      }
    };
    fetchData();
  }, []);

  const sortedResults = useMemo(() => {
    // CORREÇÃO: 'let' trocado por 'const'
    const sortableItems = [...results];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [results, sortConfig]);

  const requestSort = (key: string) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  if (status === 'loading') {
    return <p className="text-[#AAB2C8] animate-pulse">Carregando dados...</p>;
  }

  if (status === 'error') {
    return <p className="text-red-400">Erro: {error}</p>;
  }

  const headers = results.length > 0 ? Object.keys(results[0]) : [];

  return (
    <div className="overflow-x-auto bg-white/5 border border-white/10 rounded-2xl">
      <table className="w-full text-sm text-left text-[#AAB2C8]">
        <thead className="text-xs text-white uppercase bg-white/5">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="px-6 py-3 cursor-pointer hover:bg-white/10" onClick={() => requestSort(header)}>
                {header.replace(/_/g, ' ')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedResults.map((result, index) => (
            <tr key={result.ID_do_Quiz || index} className="border-b border-white/10 hover:bg-white/5">
              {headers.map((header) => (
                <td key={header} className="px-6 py-4 whitespace-nowrap">
                  {header === 'Status' ? (
                    <StatusBadge status={result[header]} />
                  ) : (
                    result[header]
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}