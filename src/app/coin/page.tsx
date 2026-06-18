"use client";
import React, { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Activity, BarChart3, Info, Zap } from "lucide-react";
import Link from "next/link";

export default function CoinDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center text-yellow-500 font-mono">
          LOADING...
        </div>
      }
    >
      <CoinDetailContent />
    </Suspense>
  );
}

interface CoinDetailData {
  symbol: string;
  lastPrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume: number;
  openInterest: string | number;
  fundingRate: string;
  orderBook: {
    bids: [number, number][];
    asks: [number, number][];
  };
}

function CoinDetailContent() {
  const searchParams = useSearchParams();
  const symbol = searchParams.get("symbol");
  const decodedSymbol = symbol ? decodeURIComponent(symbol) : "";

  const [detail, setDetail] = useState<CoinDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (!symbol) return;
    try {
      const res = await fetch(
        `/api/coin?symbol=${encodeURIComponent(decodedSymbol)}`
      );
      const json = await res.json();
      if (json.success) setDetail(json.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [symbol, decodedSymbol]);

  useEffect(() => {
    fetchDetail();
    const interval = setInterval(fetchDetail, 5000);
    return () => clearInterval(interval);
  }, [fetchDetail]);

  if (!symbol)
    return (
      <div className="text-white text-center mt-20 font-mono">
        NO SYMBOL SELECTED
      </div>
    );

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-yellow-500 font-mono animate-pulse">
        ANALYZING {decodedSymbol.split(":")[0]}...
      </div>
    );

  if (!detail)
    return (
      <div className="text-white text-center mt-20 font-mono">
        ASSET DATA NOT FOUND
      </div>
    );

  return (
    <div className="min-h-screen bg-black text-slate-200 px-4 py-6 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 bg-slate-900 border border-slate-800 rounded-full hover:bg-slate-700 transition"
          >
            <ChevronLeft size={22} />
          </Link>

          <h1 className="text-xl md:text-3xl font-black uppercase text-white tracking-tight">
            {decodedSymbol.split(":")[0]}
            <span className="ml-2 text-[10px] text-slate-500 tracking-widest">
              PERPETUAL
            </span>
          </h1>
        </div>

        {/* TOP PANEL */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          {/* LIVE PRICE */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl px-5 py-4 flex flex-col justify-center">
            <p className="text-emerald-500 text-[10px] uppercase tracking-widest font-bold">
              Live Price
            </p>

            <h2 className="text-3xl font-mono font-bold text-white mt-1">
              ${detail.lastPrice.toLocaleString()}
            </h2>

            <p
              className={`text-sm font-bold mt-1 ${
                detail.change24h >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              {detail.change24h >= 0 ? "▲ +" : "▼ "}
              {detail.change24h.toFixed(2)}%
            </p>
          </div>

          {/* STAT BOXES */}
          <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatBox
              label="24h High"
              value={`$${detail.high24h.toLocaleString()}`}
              icon={<Activity size={12} />}
            />
            <StatBox
              label="24h Low"
              value={`$${detail.low24h.toLocaleString()}`}
              icon={<Activity size={12} />}
            />
            <StatBox
              label="24h Volume"
              value={`$${(detail.volume / 1_000_000).toFixed(2)}M`}
              icon={<BarChart3 size={12} />}
            />
            <StatBox
              label="Open Interest"
              value={Number(detail.openInterest).toLocaleString()}
              icon={<Zap size={12} />}
              highlight
            />
            <StatBox
              label="Funding Rate"
              value={detail.fundingRate}
              icon={<Info size={12} />}
              highlight
              color="text-orange-400"
            />

            {/* ASK AI */}
            <button className="relative bg-slate-900/40 border border-yellow-500/30 rounded-xl px-3 py-2 flex flex-col justify-between hover:border-yellow-500 transition">
              <div className="flex items-center gap-1 text-yellow-500 text-[10px] font-bold uppercase">
                <Zap size={12} /> Ask AI
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs font-bold text-white">
                  Get Insight
                </span>
                <span className="text-yellow-500">→</span>
              </div>
            </button>
          </div>
        </div>

        {/* ORDER BOOK */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-3xl p-4 shadow-xl">
            <h3 className="text-[11px] uppercase tracking-widest text-slate-500 border-b border-slate-800 pb-3 mb-4">
              Order Book
            </h3>

            <div className="space-y-1 text-[11px] font-mono">
              {detail.orderBook.asks
                .slice(0, 12)
                .reverse()
                .map((a, i) => (
                  <div
                    key={i}
                    className="flex justify-between text-red-500"
                  >
                    <span>{a[0].toLocaleString()}</span>
                    <span className="text-slate-500">
                      {a[1].toFixed(3)}
                    </span>
                  </div>
                ))}

              <div className="my-3 text-center text-emerald-400 font-bold bg-slate-800 rounded-md py-1">
                ${detail.lastPrice.toLocaleString()}
              </div>

              {detail.orderBook.bids.slice(0, 12).map((b, i) => (
                <div
                  key={i}
                  className="flex justify-between text-green-500"
                >
                  <span>{b[0].toLocaleString()}</span>
                  <span className="text-slate-500">
                    {b[1].toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CHART PLACEHOLDER */}
          <div className="lg:col-span-9 p-4 shadow-xl">
              <ChartArea symbol={decodedSymbol} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatBoxProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  highlight?: boolean;
  color?: string;
}

function StatBox({
  label,
  value,
  icon,
  highlight = false,
  color = "text-yellow-500",
}: StatBoxProps) {
  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl px-3 py-2 flex flex-col justify-center">
      <div className="flex items-center gap-1 text-slate-500">
        {icon}
        <span className="text-[10px] uppercase tracking-wide font-semibold">
          {label}
        </span>
      </div>

      <div
        className={`mt-1 text-sm font-mono font-bold ${
          highlight ? color : "text-slate-200"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function ChartArea({ symbol }: { symbol: string }) {
  const pair = symbol.split(":")[0];

  return (
    <div className="h-[400px] md:h-[520px] w-full rounded-2xl overflow-hidden">
      <iframe
        src={`https://s.tradingview.com/widgetembed/?symbol=BINANCE%3A${pair.split('/')[0]}USDT.P&interval=60&theme=dark&style=1&timezone=Etc%2FUTC`}
        className="w-full h-full"
        frameBorder="0"
        allowTransparency
      />
    </div>
  );
}

