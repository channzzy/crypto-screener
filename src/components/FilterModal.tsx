import { X } from 'lucide-react';
import { useState } from 'react';

interface FilterSettings {
  timeFrame: string;
  stochRsi: string;
  ema: string;
  limit: number;
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterSettings) => void; // Ganti any dengan FilterSettings
  currentFilters: FilterSettings;            // Ganti any dengan FilterSettings
}

export default function FilterModal({ isOpen, onClose, onApply, currentFilters }: FilterModalProps) {
  const [tempFilters, setTempFilters] = useState<FilterSettings>(currentFilters);

  if (!isOpen) return null;

  const handleLimitChange = (val: string) => {
    // Hanya izinkan angka
    const num = parseInt(val.replace(/\D/g, '')) || 0;
    // Batasi maksimal 300
    const clampedNum = num > 300 ? 300 : num;
    setTempFilters({ ...tempFilters, limit: clampedNum });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-800/50">
          <h2 className="text-lg font-bold text-white">Filter Menu</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20}/></button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
            {/* Total Assets Input */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block tracking-widest">
              Total Assets (Max 300)
            </label>
            <input 
              type="number" 
              placeholder="Default: 100" 
              min="1"
              max="300"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-yellow-500 transition-colors text-white"
              value={tempFilters.limit || ''}
              onChange={(e) => handleLimitChange(e.target.value)}
            />
            <p className="text-[10px] text-slate-500 mt-1">* Higher limit may slow down scanning speed.</p>
          </div>
          {/* Time Frame */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block tracking-widest">Time Frame</label>
            <select 
            value={tempFilters.timeFrame}
            onChange={(e) => setTempFilters({...tempFilters, timeFrame: e.target.value})}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm outline-none"
            >
            <option value="15m">15 M</option>
            <option value="30m">30 M</option>
            <option value="1h">1 H</option>  {/* Pastikan '1h' kecil */}
            <option value="4h">4 H</option>
            <option value="1d">Daily</option> {/* Binance menggunakan '1d' untuk harian */}
            <option value="1w">Weekly</option> {/* Binance menggunakan '1w' untuk mingguan */}
            </select>
          </div>

          {/* Stochastic RSI */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block tracking-widest">Stochastic RSI</label>
            <select 
              value={tempFilters.stochRsi}
              onChange={(e) => setTempFilters({...tempFilters, stochRsi: e.target.value})}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm focus:border-yellow-500 outline-none"
            >
              <option value="all">All Conditions</option>
              <option value="overbought">K Above 80 (Overbought)</option>
              <option value="oversold">K Below 20 (Oversold)</option>
            </select>
          </div>

          {/* EMA */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block tracking-widest">EMA Condition</label>
            <select 
              value={tempFilters.ema}
              onChange={(e) => setTempFilters({...tempFilters, ema: e.target.value})}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm focus:border-yellow-500 outline-none"
            >
              <option value="all">All Trends</option>
              <option value="above">Above Price</option>
              <option value="above3">Above Price by 0-3%</option>
              <option value="below">Below Price</option>
              <option value="below3">Below Price by 0-3%</option>
            </select>
          </div>

          {/* Apply Button */}
            <button 
            onClick={() => {
                // Validasi: Jika limit kosong, 0, atau bukan angka, paksa jadi 100
                const validatedFilters = {
                ...tempFilters,
                limit: tempFilters.limit > 0 ? tempFilters.limit : 100
                };
                onApply(validatedFilters);
                onClose();
            }}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-black py-3 rounded-xl transition-all shadow-lg shadow-yellow-500/10"
            >
            APPLY FILTER
          </button>
        </div>
      </div>
    </div>
  );
}