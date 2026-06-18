import { CoinData } from "@/types";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export default function CoinCard({ coin }: { coin: CoinData }) {
  const cleanSymbol = (symbol: string) => symbol.split(':')[0];
  const baseAsset = coin.symbol.split('/')[0].toLowerCase();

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
    <div className={`rounded-xl border p-4 shadow-sm transition
      ${coin.idealToTrade === 'GOOD TO BUY' ? 'border-green-500/30 bg-green-500/5' :
        coin.idealToTrade === 'GOOD TO SELL' ? 'border-red-500/30 bg-red-500/5' :
        'border-slate-200 bg-slate-800'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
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
          <div className="font-bold">{cleanSymbol(coin.symbol)}</div>
        </div>

        <Link
          href={`/coin?symbol=${coin.symbol}`}
          className="text-slate-400 hover:text-yellow-500"
        >
          <ExternalLink size={18} />
        </Link>
      </div>

      {/* Price */}
      <div className="flex justify-between text-sm mb-2 mt-2">
        <span className="text-slate-500">Price</span>
        <span className="font-mono text-emerald-600">${coin.price}</span>
      </div>

      {/* Change */}
      <div className="flex justify-between text-sm mb-2">
        <span className="text-slate-500">24H</span>
        <span className={coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'}>
          {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
        </span>
      </div>

      {/* Indicator */}
      <div className="flex justify-between text-sm mb-2">
        <span className="text-slate-500">Stoch RSI</span>
        <span className="font-mono">{coin.stochK}</span>
      </div>

      {/* EMA Price */}
      <div className="flex justify-between text-sm mb-2">
        <span className="text-slate-500">EMA Price</span>
        <span className="font-mono">{formatSmartNumber(coin.ema)}</span>
      </div>

      {/* Trend */}
      <div className="flex justify-between text-sm mb-3">
        <span className="text-slate-500">Trend</span>
        <span className={coin.emaTrend === 'Above EMA' ? 'text-green-500' : 'text-red-500'}>
          {coin.emaTrend}
        </span>
      </div>

      {/* Signal */}
      <div className="text-center">
        <span className={`inline-block px-3 py-1 rounded text-[10px] font-black tracking-wider ${
          coin.idealToTrade === 'GOOD TO BUY' ? 'bg-green-600 text-white animate-pulse' : 
          coin.idealToTrade === 'GOOD TO SELL' ? 'bg-red-600 text-white animate-pulse' : 
          'bg-slate-800 text-slate-500'
        }`}>
          {coin.idealToTrade}
        </span>
      </div>
    </div>
  );
}
