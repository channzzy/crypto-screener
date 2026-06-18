import { exchange } from "@/lib/crypto";
import { NextResponse } from "next/server";
import { EMA, StochasticRSI } from "technicalindicators";
import { CoinData } from "@/types";

export async function GET(request: Request) {
    const searchParams = new URL(request.url).searchParams;
    const params = Object.fromEntries(searchParams);

    // 1. Parameter Dasar
    const tf = (params.tf || '1h').toLowerCase();
    let limit = parseInt(params.limit || '100');
    if (limit > 300) limit = 300;

    // 2. Parameter Teknikal Dinamis dari Settings Modal
    const stochK = parseInt(params.stochK || '3');
    const stochD = parseInt(params.stochD || '3');
    const stochRsiLength = parseInt(params.stochRsiLength || '14');
    const stochStochLength = parseInt(params.stochStochLength || '14');
    const emaLength = parseInt(params.emaLength || '200');

    // Helper untuk menentukan index OHLCV berdasarkan source (Open: 1, High: 2, Low: 3, Close: 4)
    const getSourceIndex = (source: string) => {
        switch (source) {
            case 'open': return 1;
            case 'high': return 2;
            case 'low': return 3;
            default: return 4; // close
        }
    };

    try {
        // const stableCoins = ['USDT', 'USDC', 'BUSD', 'DAI', 'TUSD', 'FDUSD', 'USDP', 'USTC'];
        const tickers = await exchange.fetchTickers();

        // Ganti bagian filter koin di route.ts
        const sortedTickers = Object.keys(tickers)
            .filter(symbol => {
                // 1. Harus mengandung USDT dan berakhiran :USDT (Format standar Perpetual)
                const isUsdtPair = symbol.includes('USDT');
                const isNormalPair = symbol.endsWith(':USDT');

                // 2. Buang Index, Premium, Debt, dll
                const isTrash = symbol.includes('INDEX') || 
                                symbol.includes('PREMIUM') || 
                                symbol.includes('DEBT') ||
                                symbol.includes('_'); // Koin indeks binance sering pakai underscore

                // 3. Pastikan baseSymbol bukan stablecoin
                const baseSymbol = symbol.split('/')[0];
                const isNotStable = !['USDT', 'USDC', 'FDUSD', 'BUSD', 'DAI'].includes(baseSymbol);

                // 4. VALIDASI KRUSIAL: Pastikan koin memiliki status "TRADING"
                // CCXT menyimpan informasi pasar tambahan di properti .info
                const marketInfo = exchange.market(symbol);
                const isTrading = marketInfo && marketInfo.active === true;

                // 5. Filter Likuiditas
                const hasVolume = (tickers[symbol].quoteVolume || 0) > 10000;

                return isUsdtPair && isNormalPair && !isTrash && isNotStable && isTrading && hasVolume;
            })
            .sort((a, b) => (tickers[b].quoteVolume || 0) - (tickers[a].quoteVolume || 0))
            .slice(0, limit);

        const fetchCoinStats = async (symbol: string): Promise<CoinData | null> => {
            try {
                // Ambil data lebih banyak dari EMA Length agar perhitungan akurat
                const fetchLimit = emaLength + 100;
                const ohlcv = await exchange.fetchOHLCV(symbol, tf, undefined, fetchLimit);
                if (ohlcv.length < emaLength) return null;

                // Mapping harga berdasarkan Source yang dipilih di Settings
                const rsiCloses = ohlcv.map(candle => candle[getSourceIndex(params.rsiSource)] as number);
                const emaCloses = ohlcv.map(candle => candle[getSourceIndex(params.emaSource)] as number);

                // 3. Hitung EMA dengan length dinamis
                const emaValues = EMA.calculate({ period: emaLength, values: emaCloses });
                const lastEma = emaValues[emaValues.length - 1];
                const lastClose = emaCloses[emaCloses.length - 1];

                if (lastEma === undefined) return null;

                const distToEma = ((lastClose - lastEma) / lastEma) * 100;
                const emaTrend = lastClose > lastEma ? 'Above EMA' : 'Below EMA';

                // 4. Hitung Stochastic RSI dengan parameter dinamis
                const stochRSIValues = StochasticRSI.calculate({
                    values: rsiCloses,
                    rsiPeriod: stochRsiLength,
                    stochasticPeriod: stochStochLength,
                    kPeriod: stochK,
                    dPeriod: stochD,
                });
                
                const lastStoch = stochRSIValues[stochRSIValues.length - 1];
                if (!lastStoch) return null;

                let rsiStatus: 'Oversold' | 'Overbought' | 'Normal' = 'Normal';
                if (lastStoch.k <= 20) rsiStatus = 'Oversold';
                else if (lastStoch.k >= 80) rsiStatus = 'Overbought';

                // Logika Sinyal
                let idealToTrade = 'WAIT AND SEE';                
                if (emaTrend === 'Above EMA' && distToEma <= 3 && rsiStatus === 'Oversold') {
                    idealToTrade = 'GOOD TO BUY';
                } else if (emaTrend === 'Below EMA' && distToEma >= -3 && rsiStatus === 'Overbought') {
                    idealToTrade = 'GOOD TO SELL';
                }
                
                return {
                    symbol,
                    price: lastClose, // Kirim nilai asli tanpa toFixed
                    stochK: Number(lastStoch.k.toFixed(2)),
                    stochD: Number(lastStoch.d.toFixed(2)),
                    ema: lastEma, // Kirim nilai asli tanpa toFixed
                    distToEma: Number(distToEma.toFixed(2)),
                    rsiStatus,
                    emaTrend,
                    idealToTrade,
                    change24h: tickers[symbol].percentage || 0
                };
            } catch (error) {
                console.error(`Error fetching data for ${symbol}:`, error);
                return null;
            }
        };

        const results = await Promise.all(sortedTickers.map(symbol => fetchCoinStats(symbol)));
        return NextResponse.json(results.filter((data): data is CoinData => data !== null));

    } catch (error) {
        console.error('Error fetching tickers:', error);
        return NextResponse.json({ error: 'Failed to fetch coin data' }, { status: 500 });
    }
}