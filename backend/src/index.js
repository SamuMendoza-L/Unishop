const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes        = require('./routes/auth.routes');
const dashboardRoutes   = require('./routes/dashboard.routes');
const productosRoutes   = require('./routes/productos.routes');
const pedidosRoutes     = require('./routes/pedidos.routes');
const mensajesRoutes    = require('./routes/mensajes.routes');
const gastosRoutes      = require('./routes/gastos.routes');
const movimientosRoutes = require('./routes/movimientos.routes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', methods: ['GET','POST'] },
});

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth',         authRoutes);
app.use('/api/dashboard',    dashboardRoutes);
app.use('/api/productos',    productosRoutes);
app.use('/api/pedidos',      pedidosRoutes);
app.use('/api/mensajes',     mensajesRoutes);
app.use('/api/gastos',       gastosRoutes);
app.use('/api/movimientos',  movimientosRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true, msg: 'UniShop API funcionando 🚀' }));

io.on('connection', socket => {
  socket.on('join',    userId => socket.join(userId));
  socket.on('mensaje', ({ paraId, mensaje }) => io.to(paraId).emit('mensaje', mensaje));
});

app.set('io', io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 API en http://localhost:${PORT}`));
