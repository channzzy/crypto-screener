// src/app/api/coin/route.ts
import { exchange } from "@/lib/crypto";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol'); 
  console.log(symbol);
  

  if (!symbol) {
    return NextResponse.json({ success: false, error: "Symbol required" }, { status: 400 });
  }

  try {
    const decodedSymbol = decodeURIComponent(symbol);
    await exchange.loadMarkets();

    // Memanggil 4 endpoint CCXT secara paralel untuk efisiensi maksimal
    const [ticker, orderBook, oiData, fundingData] = await Promise.all([
      exchange.fetchTicker(decodedSymbol),
      exchange.fetchOrderBook(decodedSymbol), // Batasi 15 baris agar response enteng
      exchange.fetchOpenInterest(decodedSymbol),
      exchange.fetchFundingRate(decodedSymbol), // Menggunakan metode resmi CCXT
    ]);

    const fundingRateRaw = fundingData.fundingRate 
    ? (fundingData.fundingRate * 100) 
    : 0;

    const formattedFunding = parseFloat(fundingRateRaw.toFixed(6)) + "%";

    return NextResponse.json({
      success: true,
      data: {
        symbol: decodedSymbol,
        lastPrice: ticker.last,
        change24h: ticker.percentage,
        high24h: ticker.high,
        low24h: ticker.low,
        volume: ticker.quoteVolume,
        // Data Open Interest
        openInterest: oiData.openInterestAmount, 
        // Data Funding Rate dari fetchFundingRate (lebih akurat)
        fundingRate: formattedFunding,
        orderBook: {
          bids: orderBook.bids,
          asks: orderBook.asks,
        }
      }
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    console.error("Detail API Error:", errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}