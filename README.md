# TradeSync: Real-Time High-Frequency Trading Dashboard

![Project Status](https://img.shields.io/badge/status-live-success)
![Tech Stack](https://img.shields.io/badge/stack-Next.js_Node_Socket.io-blue)

## Overview
TradeSync is a real-time, multi-client equity management system designed to simulate high-frequency trading environments. It features a **split-stack architecture** where a Node.js/Express backend manages a centralized in-memory ledger, broadcasting state changes via WebSockets to connected Next.js clients with sub-20ms latency.

The system integrates live market data (BTC/ZAR) via external APIs to simulate market volatility and handles concurrent user transactions using an optimistic concurrency model.

## Architecture
The application follows a **Publisher-Subscriber** pattern:

1.  **State Authority (Server):** Holds the "Golden Copy" of the portfolio balance and transaction history.
2.  **Market Maker (Worker):** A background process polls the CoinGecko API every 10 seconds to inject live volatility into the system.
3.  **Real-Time Bridge (Socket.io):** Pushes binary state updates to all connected clients instantly, eliminating the need for client-side polling.

## Key Features
* **Real-Time Synchronization:** Bi-directional communication ensures all users see the exact same portfolio value at the same millisecond.
* **Live Market Data:** Integration with CoinGecko API for real-time Bitcoin (ZAR) pricing.
* **Event-Driven Architecture:** Decoupled frontend and backend logic using WebSocket events (`trade_order`, `market_update`).
* **Dynamic Visualization:** Recharts implementation using SVG paths for performant, 60fps data rendering.

## Tech Stack
* **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/ui
* **Backend:** Node.js, Express, Socket.io
* **Data Visualization:** Recharts
* **External API:** CoinGecko

## Running Locally

1. **Clone the repository**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/tradesync.git](https://github.com/YOUR_USERNAME/tradesync.git)
   cd tradesync
