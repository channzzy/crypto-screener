export interface CoinData{
    symbol: string;
    price: number;
    stochK: number;
    stochD: number;
    ema: number;
    distToEma: number;
    rsiStatus: string;
    emaTrend: 'Above EMA' | 'Below EMA';
    idealToTrade: string;
    change24h: number;
}

export interface TechnicalSettings {
  stochK: number;
  stochD: number;
  rsiLength: number;
  stochasticLength: number;
  rsiSource: 'open' | 'high' | 'low' | 'close';
  emaLength: number;
  emaSource: 'open' | 'high' | 'low' | 'close';
}

export interface CoinDetailData {
  symbol: string;
  lastPrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume: number;
  fundingRate: string;
  orderBook: {
    bids: [number, number][]; // Tuple [price, amount]
    asks: [number, number][]; // Tuple [price, amount]
  };
}