import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import axios from 'axios'; // Import Axios

// 1. App Configuration
const app = express();
app.use(cors());

// 2. Create HTTP Server
const server = http.createServer(app);

// 3. Initialize Socket.io
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// 4. State
interface DataPoint {
  time: string;
  value: number;
}

let marketState = {
  portfolioBalance: 1000000, 
  bitcoinPrice: 0, // NEW: Track live BTC price
  activeUsers: 0,
  history: [{ time: new Date().toLocaleTimeString(), value: 1000000 }] as DataPoint[]
};

// 5. THE BACKGROUND WORKER (The "Market Maker")
// This runs automatically every 10 seconds
setInterval(async () => {
    try {
        // Fetch Bitcoin price in ZAR (South African Rand)
        const response = await axios.get(
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=zar'
        );
        
        const newPrice = response.data.bitcoin.zar;
        marketState.bitcoinPrice = newPrice;

        // Simulate market impact on our portfolio
        // (If BTC goes up, our portfolio artificially grows slightly for visual effect)
        // In a real app, you'd calculate this based on holdings. Here we just add noise.
        const randomFluctuation = (Math.random() - 0.5) * 500; 
        marketState.portfolioBalance += randomFluctuation;

        // Add to history
        const newPoint = {
            time: new Date().toLocaleTimeString(),
            value: marketState.portfolioBalance
        };

        if (marketState.history.length > 50) marketState.history.shift();
        marketState.history.push(newPoint);

        // Broadcast updates to everyone
        io.emit('market_update', marketState);
        
        console.log(`BTC Price Update: R ${newPrice}`);

    } catch (error) {
        console.error("Error fetching market data");
    }
}, 10000); // Run every 10 seconds

// 6. WebSocket Logic
io.on('connection', (socket) => {
  console.log('User Connected:', socket.id);
  marketState.activeUsers++;
  
  // Send immediate state
  socket.emit('market_update', marketState);

  socket.on('trade_order', (amount: number) => {
    marketState.portfolioBalance += amount;
    // We update history immediately on trade too
    const newPoint = {
        time: new Date().toLocaleTimeString(),
        value: marketState.portfolioBalance
    };
    if (marketState.history.length > 50) marketState.history.shift();
    marketState.history.push(newPoint);
    
    io.emit('market_update', marketState);
  });

  socket.on('disconnect', () => {
    marketState.activeUsers--;
    io.emit('market_update', marketState);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING: http://localhost:${PORT}`);
});