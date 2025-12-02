"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface MarketState {
  portfolioBalance: number;
  bitcoinPrice: number; // NEW field
  activeUsers: number;
  history: { time: string; value: number }[];
}

let socket: Socket;

export default function Home() {
  const [marketState, setMarketState] = useState<MarketState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [tradeAmount, setTradeAmount] = useState<string>("1000"); // Default trade size R1,000

  const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

  useEffect(() => {
    // Connect using the dynamic URL
    socket = io(SOCKET_URL);
    console.log("Connecting to backend at:", SOCKET_URL);

    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("market_update", (data: MarketState) => {
      setMarketState(data);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Handler for Buying (Spend Money -> Decrease Balance)
  const handleBuy = () => {
    if (!socket) return;
    const value = parseInt(tradeAmount);
    // sending negative number because buying costs money
    socket.emit('trade_order', -value);
  };

  // Handler for Selling (Receive Money -> Increase Balance)
  const handleSell = () => {
    if (!socket) return;
    const value = parseInt(tradeAmount);
    socket.emit('trade_order', value);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center font-sans p-4">
      <Card className="border-slate-800 bg-slate-900 shadow-2xl w-full max-w-md relative overflow-hidden p-8">

        {/* Status Indicator */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-red-500"}`}></div>
          <span className="text-[10px] text-slate-500 tracking-widest uppercase">
            {isConnected ? "System Online" : "Disconnected"}
          </span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white tracking-widest border-l-4 border-emerald-500 pl-4">
            TRADESYNC <span className="text-slate-600 font-normal">PRO</span>
          </h1>
        </div>

        {/* Balance Display */}
        <div className="text-center mb-8">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-2">Global Fund Equity</p>
          <div className={`text-5xl font-mono font-bold tracking-tighter transition-colors duration-300 ${(marketState?.portfolioBalance || 0) < 0 ? "text-red-500" : "text-white"
            }`}>
            {marketState ? (
              <>
                {/* ZAR Currency Symbol */}
                <span className="text-slate-600 mr-2">R</span>

                {/* SA Locale Formatting */}
                {marketState.portfolioBalance.toLocaleString('en-ZA', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </>
            ) : (
              <span className="animate-pulse text-slate-700">Loading...</span>
            )}
          </div>
        </div>

        {/* CHART SECTION */}
        <div className="h-40 w-full mb-6 -ml-4">
          {marketState?.history && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketState.history}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  hide={true}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  hide={true}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981' }}
                  formatter={(value: number) => [`R ${value.toLocaleString()}`, "Equity"]}
                  labelStyle={{ display: 'none' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Trade Controls */}
        <div className="bg-slate-950/50 rounded-lg p-4 mb-6 border border-slate-800">
          <div className="flex gap-4 mb-4">
            <Input
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              className="bg-slate-900 border-slate-700 text-white text-center text-lg font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={handleBuy}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 tracking-wider"
            >
              BUY (-R)
            </Button>
            <Button
              onClick={handleSell}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-6 tracking-wider"
            >
              SELL (+R)
            </Button>
          </div>
        </div>

        {/* Footer Metrics */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-6">
          <div className="text-center border-r border-slate-800">
            <p className="text-[10px] text-slate-500 uppercase mb-1">Active Terminals</p>
            <p className="text-xl font-mono text-emerald-400">{marketState?.activeUsers || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-slate-500 uppercase mb-1">Live BTC Price (ZAR)</p>
            <div className="flex items-center justify-center gap-2">
              {/* Blinking Dot for Live Feed */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <p className="text-xl font-mono text-amber-400">
                R {marketState?.bitcoinPrice?.toLocaleString() || "---"}
              </p>
            </div>
          </div>
        </div>

      </Card>
    </div>
  );
}