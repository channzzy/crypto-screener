import { CoinData } from "@/types";
import Link from "next/link"; // Import Link untuk navigasi
import { ExternalLink } from "lucide-react"; // Opsi icon tambahan

export default function CoinRow({ coin }: { coin: CoinData }) {
  const cleanSymbol = (symbol: string) => symbol.split(':')[0];
  const baseAsset = coin.symbol.split('/')[0].toLowerCase();

  // Fungsi Helper untuk format angka yang cerdas
  const formatSmartNumber = (num: number) => {
    if (num >= 100) {
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      }).format(num);
    } else if (num >= 1) {
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      }).format(num);
    } else {
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 8,
      }).format(num);
    }
  };

  return (
    <tr className={`border-b border-slate-100 ${
      coin.idealToTrade === 'GOOD TO BUY' ? 'bg-green-500/5' : 
      coin.idealToTrade === 'GOOD TO SELL' ? 'bg-red-500/5' : ''
    }`}>
      {/* Kolom Simbol & Icon */}
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
            <img 
              src={`https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/${baseAsset}.png`}
              alt={baseAsset}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${baseAsset}&background=random&color=fff&bold=true`;
              }}
            />
          </div>
          <div className="font-bold text-white">{cleanSymbol(coin.symbol)}</div>
        </div>
      </td>

      {/* Kolom Harga */}
      <td className="p-4 font-mono text-sm text-emerald-600">
        ${formatSmartNumber(coin.price)}
      </td>

      {/* Kolom Change */}
      <td className="p-4 font-mono text-sm">
        <div className={`${coin.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
        </div>
      </td>

      {/* Kolom Stoch RSI */}
      <td className="p-4">
        <div className="text-xs text-slate-600 font-mono">K: {coin.stochK}</div>
        <div className={`text-[10px] font-bold uppercase ${
          coin.rsiStatus === 'Oversold' ? 'text-blue-600' : 
          coin.rsiStatus === 'Overbought' ? 'text-orange-600' : 'text-slate-400'
        }`}>
          {coin.rsiStatus}
        </div>
      </td>

      {/* Kolom EMA Price */}
      <td className="p-4 font-mono text-xs text-slate-500">
        {formatSmartNumber(coin.ema)}
      </td>
      
      {/* Kolom Tren EMA & Jarak */}
      <td className="p-4">
        <div className={`text-xs font-medium ${
          coin.emaTrend === 'Above EMA' ? 'text-green-500' : 'text-red-500'
        }`}>
          {coin.emaTrend}
        </div>
        <div className="text-[10px] text-slate-500 italic font-mono">
          {coin.distToEma}% from EMA
        </div>
      </td>

      {/* Kolom Sinyal Trading */}
      <td className="p-4 text-center">
        <span className={`inline-block px-3 py-1 rounded text-[10px] font-black tracking-wider ${
          coin.idealToTrade === 'GOOD TO BUY' ? 'bg-green-600 text-white animate-pulse' : 
          coin.idealToTrade === 'GOOD TO SELL' ? 'bg-red-600 text-white animate-pulse' : 
          'bg-slate-800 text-slate-500'
        }`}>
          {coin.idealToTrade}
        </span>
      </td>

      {/* TOMBOL DETAIL BARU */}
      <td className="p-4 text-right">
        <Link 
          href={`/coin?symbol=${coin.symbol}`}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors inline-block text-slate-400 hover:text-yellow-600"
          title="View Detail"
        >
          <ExternalLink size={18} />
        </Link>
      </td>
    </tr>
  );
}