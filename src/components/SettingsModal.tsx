"use client";
import { X, RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { TechnicalSettings } from '@/types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: TechnicalSettings) => void;
  currentSettings: TechnicalSettings;
}

export default function SettingsModal({ isOpen, onClose, onSave, currentSettings }: SettingsModalProps) {
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [tempSettings, setTempSettings] = useState<TechnicalSettings>(currentSettings);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setTempSettings(currentSettings);
  }

  if (!isOpen) return null;

  const sources: TechnicalSettings['rsiSource'][] = ['open', 'high', 'low', 'close'];

  // Fungsi Validasi: Hanya angka yang boleh masuk
  const handleNumberChange = (key: keyof TechnicalSettings, value: string) => {
    // Regex: Menghapus apapun yang bukan angka
    const cleanValue = value.replace(/\D/g, '');
    setTempSettings({
      ...tempSettings,
      [key]: cleanValue === '' ? 0 : parseInt(cleanValue)
    });
  };

  const handleReset = () => {
    setTempSettings({
      stochK: 3,
      stochD: 3,
      rsiLength: 14,
      stochasticLength: 14, // Sudah ditambahkan
      rsiSource: 'close',
      emaLength: 200,
      emaSource: 'close'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 text-slate-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-800/50 font-bold uppercase tracking-widest text-sm text-yellow-500">
          <h2>Settings Menu</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20}/>
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar text-left">
          {/* Stochastic RSI Section */}
          <section className="space-y-4">
            <h3 className="text-yellow-500 text-xs font-black uppercase tracking-wider flex justify-between items-center text-left">
              Stochastic RSI
              <button onClick={handleReset} className="text-slate-500 hover:text-yellow-500 flex items-center gap-1 font-bold lowercase transition-all outline-none">
                <RotateCcw size={12}/> reset
              </button>
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold">K</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-yellow-500 outline-none font-mono" 
                  value={tempSettings.stochK} 
                  onChange={e => handleNumberChange('stochK', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold">D</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-yellow-500 outline-none font-mono" 
                  value={tempSettings.stochD} 
                  onChange={e => handleNumberChange('stochD', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold">RSI Length</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-yellow-500 outline-none font-mono" 
                  value={tempSettings.rsiLength} 
                  onChange={e => handleNumberChange('rsiLength', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold text-left">Stochastic Length</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-yellow-500 outline-none font-mono" 
                  value={tempSettings.stochasticLength} 
                  onChange={e => handleNumberChange('stochasticLength', e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold">RSI Source</label>
                <select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm capitalize outline-none focus:border-yellow-500 cursor-pointer" 
                  value={tempSettings.rsiSource} 
                  onChange={e => setTempSettings({...tempSettings, rsiSource: e.target.value as TechnicalSettings['rsiSource']})}>
                  {sources.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* EMA Section */}
          <section className="space-y-4 pt-4 border-t border-slate-800 text-blue-500">
            <h3 className="text-xs font-black uppercase tracking-wider text-left">Exponential Moving Average</h3>
            <div className="grid grid-cols-2 gap-4 text-slate-200">
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold text-left">EMA Length</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm focus:border-blue-500 outline-none font-mono" 
                  value={tempSettings.emaLength} 
                  onChange={e => handleNumberChange('emaLength', e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-1 uppercase font-bold text-left">Source</label>
                <select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm capitalize outline-none focus:border-blue-500 cursor-pointer" 
                  value={tempSettings.emaSource} 
                  onChange={e => setTempSettings({...tempSettings, emaSource: e.target.value as TechnicalSettings['emaSource']})}>
                  {sources.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </section>

          <button 
            onClick={() => { onSave(tempSettings); onClose(); }} 
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 rounded-xl transition-all shadow-lg mt-4 active:scale-95 outline-none"
          >
            SAVE SETTINGS
          </button>
        </div>
      </div>
    </div>
  );
}