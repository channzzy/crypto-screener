"use client";
import { useEffect, useState, useCallback } from 'react';
import { CoinData, TechnicalSettings } from '@/types';
import ScreenerList from "@/components/ScreenerList";
import FilterModal from '@/components/FilterModal';
import { Settings, Filter } from 'lucide-react'; // Import icons
import SettingsModal from '@/components/SettingsModal';

export default function Home() {
  const [data, setData] = useState<CoinData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [techSettings, setTechSettings] = useState<TechnicalSettings>({
  stochK: 3,
  stochD: 3,
  rsiLength: 14,
  stochasticLength: 14,
  rsiSource: 'close',
  emaLength: 200,
  emaSource: 'close'
});
const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [filters, setFilters] = useState({
    timeFrame: '1h',
    stochRsi: 'all',
    ema: 'all',
    limit: 100,
  });

const fetchData = useCallback(async () => {
  setLoading(true);
  try {
    const params = new URLSearchParams({
      tf: filters.timeFrame,
      limit: filters.limit.toString(),
      // Tambahkan settings ke query string
      ...Object.fromEntries(Object.entries(techSettings).map(([k, v]) => [k, v.toString()]))
    });
    
    const res = await fetch(`/api/screen?${params}`);
    const json = await res.json();
    setData(json);
  } catch (e) { console.error(e); }
  finally { setLoading(false); }
}, [filters.timeFrame, filters.limit, techSettings]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

const filteredData = data.filter(coin => {
    const matchSearch = coin.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchStoch = true;
    if (filters.stochRsi === 'overbought') matchStoch = coin.stochK >= 80;
    if (filters.stochRsi === 'oversold') matchStoch = coin.stochK <= 20;

    let matchEma = true;
    if (filters.ema === 'above') matchEma = coin.distToEma > 0;
    if (filters.ema === 'above3') matchEma = coin.distToEma > 0 && coin.distToEma <= 3;
    if (filters.ema === 'below') matchEma = coin.distToEma < 0;
    if (filters.ema === 'below3') matchEma = coin.distToEma < 0 && coin.distToEma >= -3;

    return matchSearch && matchStoch && matchEma;
  });

    return (
    <main className="min-h-screen bg-transparent p-4 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-8">
          <h1 className="text-2xl font-black bg-linear-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            CRYPTO SCREENER
          </h1>
        </header>

        {/* --- CONTROL PANEL (Sesuai Sketsa) --- */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {/* Input Coin Name */}
          <div className="relative flex-1 min-w-50">
            <input 
              type="text" 
              placeholder="Input Coin Name" 
              className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-yellow-500 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Button */}
          <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all">
            <Filter size={16} />
            Filter
          </button>

          {/* Settings Button (Gear Icon) */}
          <button onClick={() => setIsSettingsOpen(true)} className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-all ml-auto">
            <Settings size={20} className="text-slate-400 hover:text-yellow-500" />
          </button>
        </div>
        {/* --- END CONTROL PANEL --- */}

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 animate-pulse text-sm font-mono">Scanning Assets...</p>
          </div>
        ) : (
          <ScreenerList data={filteredData} />
        )}
      </div>
      {/* Komponen Modal */}
      <FilterModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onApply={(newFilters) => setFilters(newFilters)}
        currentFilters={filters}
      />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        currentSettings={techSettings}
        onSave={(newSet) => setTechSettings(newSet)}
      />
    </main>
  );
}