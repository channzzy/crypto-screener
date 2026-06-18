import { CoinData } from "@/types";
import ScreenerTable from "./ScreenerTable";
import CoinCard from "./CoinCard";
import "../app/screener.css";

export default function ScreenerList({ data }: { data: CoinData[] }) {
  return (
    <>
      {/* MOBILE */}
      <div className="show-mobile">
        {data.map((coin) => (
          <CoinCard key={coin.symbol} coin={coin} />
        ))}
      </div>

      {/* DESKTOP */}
      <div className="show-desktop">
        <ScreenerTable data={data} />
      </div>
    </>
  );
}
