"use client";
import { useState, useRef, useEffect } from 'react';
import { CoinData } from '@/types';
import CoinRow from './CoinRow';
import { ChevronUp, ChevronDown, ListFilter } from 'lucide-react';

interface ScreenerTableProps {
  data: CoinData[];
}

type SortKeys = 'symbol' | 'price' | 'change24h' | 'stochK';

export default function ScreenerTable({ data }: ScreenerTableProps) {
  const [sortKey, setSortKey] = useState<SortKeys | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'none'>('none');
  const [activeDropdown, setActiveDropdown] = useState<SortKeys | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedData = [...data].sort((a, b) => {
    if (!sortKey || sortOrder === 'none') return 0;
    const valA = a[sortKey];
    const valB = b[sortKey];
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const renderSortMenu = (key: SortKeys) => (
    <div className="relative inline-block ml-2">
      <button
        onClick={() => setActiveDropdown(activeDropdown === key ? null : key)}
        className={`p-1 rounded hover:bg-slate-700 transition-colors ${
          sortKey === key ? 'text-yellow-400' : 'text-slate-400'
        }`}
      >
        <ListFilter size={14} />
      </button>

      {activeDropdown === key && (
        <div
          ref={dropdownRef}
          className="absolute left-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 overflow-hidden text-sm"
        >
          <button
            onClick={() => {
              setSortKey(key);
              setSortOrder('asc');
              setActiveDropdown(null);
            }}
            className="w-full text-left p-3 hover:bg-slate-800 flex items-center gap-3 transition-colors text-slate-200"
          >
            <ChevronUp size={16} /> Sort ascending
          </button>

          <button
            onClick={() => {
              setSortKey(key);
              setSortOrder('desc');
              setActiveDropdown(null);
            }}
            className="w-full text-left p-3 hover:bg-slate-800 flex items-center gap-3 transition-colors text-slate-200"
          >
            <ChevronDown size={16} /> Sort descending
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-700 bg-slate-900 shadow-xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-800 text-slate-400 text-[10px] uppercase tracking-widest font-bold border-b border-slate-700">
            <th className="p-4">
              <div className="flex items-center text-white">NAME {renderSortMenu('symbol')}</div>
            </th>
            <th className="p-4">
              <div className="flex items-center">PRICE {renderSortMenu('price')}</div>
            </th>
            <th className="p-4">
              <div className="flex items-center">CHANGE {renderSortMenu('change24h')}</div>
            </th>
            <th className="p-4">
              <div className="flex items-center">STOCH RSI {renderSortMenu('stochK')}</div>
            </th>
            <th className="p-4">EMA PRICE</th>
            <th className="p-4">TREND</th>
            <th className="p-4 text-center">CONDITION</th>
            <th className="p-4">ACTION</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-800">
          {sortedData.map((coin) => (
            <CoinRow key={coin.symbol} coin={coin} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
