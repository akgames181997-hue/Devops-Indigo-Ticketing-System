const express = require('express');
const app = express();
const port = process.env.PORT || 3000; // Heroku/Fargate compatible

// ========================================
// MIDDLEWARE - Production Settings
// ========================================
app.use(express.json({ limit: '10mb' })); // Large payloads
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.')); // Serve HTML/CSS/JS

// CORS for frontend (localhost + production)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Rate limiting simulation (production ready)
const requestCount = new Map();
app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const userRequests = requestCount.get(ip) || [];
  const recent = userRequests.filter(time => now - time < 60000); // 1 min window
  if (recent.length > 50) {
    return res.status(429).json({ error: 'Too many requests' });
  }
  recent.push(now);
  requestCount.set(ip, recent);
  next();
});

// ========================================
// HEALTH + MONITORING ENDPOINTS
// ========================================
app.get('/health', (req, res) => {
  res.json({ 
    status: 'IndiGo Air API Live!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    port: port
  });
});

app.get('/api/status', (req, res) => {
  res.json({ 
    servers: 'Online',
    flights: '5K+ routes',
    bookings: 'Processing 24/7'
  });
});

// ========================================
// PREMIUM FLIGHTS API - Real Indian Routes
// ========================================
app.get('/api/flights', (req, res) => {
  const { from, to, date } = req.query;
  
  if (!from || !to) {
    return res.status(400).json({ error: 'Missing from/to parameters' });
  }

  // REALISTIC INDIAN AIRLINE DATA (5 flights/route)
  const realisticFlights = [
    {
      id: '6E217',
      airline: 'IndiGo',
      flightNo: '6E-217',
      origin: from,
      dest: to,
      originFull: `${from === 'BOM' ? 'Mumbai' : from === 'DEL' ? 'Delhi' : 'Bengaluru'} (${from})`,
      destFull: `${to === 'DEL' ? 'Delhi' : to === 'BOM' ? 'Mumbai' : 'Bengaluru'} (${to})`,
      price: Math.floor(Math.random() * 3000) + 2500, // ₹2500-5500
      originalPrice: Math.floor(Math.random() * 2000) + 4500,
      duration: '2h 25m',
      time: { depart: '06:45', arrive: '09:10' },
      stops: 0,
      seats: Math.floor(Math.random() * 50) + 150, // 150-200 seats
      aircraft: 'A320neo',
      class: 'Economy',
      baggage: '15kg',
      meal: 'Included'
    },
    {
      id: 'AI423',
      airline: 'Air India',
      flightNo: 'AI-423',
      origin: from, dest: to,
      originFull: `${from === 'BOM' ? 'Mumbai' : from === 'DEL' ? 'Delhi' : 'Bengaluru'} (${from})`,
      destFull: `${to === 'DEL' ? 'Delhi' : to === 'BOM' ? 'Mumbai' : 'Bengaluru'} (${to})`,
      price: Math.floor(Math.random() * 2500) + 4500,
      originalPrice: Math.floor(Math.random() * 1500) + 6500,
      duration: '2h 30m',
      time: { depart: '09:30', arrive: '12:00' },
      stops: 0,
      seats: Math.floor(Math.random() * 40) + 140,
      aircraft: 'B787-8',
      class: 'Economy',
      baggage: '25kg',
      meal: 'Premium Meal'
    },
    {
      id: 'UK817',
      airline: 'Vistara',
      flightNo: 'UK-817',
      origin: from, dest: to,
      originFull: `${from === 'BOM' ? 'Mumbai' : from === 'DEL' ? 'Delhi' : 'Bengaluru'} (${from})`,
      destFull: `${to === 'DEL' ? 'Delhi' : to === 'BOM' ? 'Mumbai' : 'Bengaluru'} (${to})`,
      price: Math.floor(Math.random() * 2000) + 6500,
      originalPrice: Math.floor(Math.random() * 1500) + 8500,
      duration: '2h 20m',
      time: { depart: '14:20', arrive: '16:40' },
      stops: 0,
      seats: Math.floor(Math.random() * 30) + 120,
      aircraft: 'A320neo',
      class: 'Premium Economy',
      baggage: '20kg',
      meal: 'Gourmet'
    },
    {
      id: 'SG945',
      airline: 'SpiceJet',
      flightNo: 'SG-945',
      origin: from, dest: to,
      originFull: `${from === 'BOM' ? 'Mumbai' : from === 'DEL' ? 'Delhi' : 'Bengaluru'} (${from})`,
      destFull: `${to === 'DEL' ? 'Delhi' : to === 'BOM' ? 'Mumbai' : 'Bengaluru'} (${to})`,
      price: Math.floor(Math.random() * 1500) + 2000,
      originalPrice: Math.floor(Math.random() * 1000) + 3500,
      duration: '2h 35m',
      time: { depart: '17:50', arrive: '20:25' },
      stops: 0,
      seats: Math.floor(Math.random() * 60) + 160,
      aircraft: 'B737-800',
      class: 'Economy',
      baggage: '15kg',
      meal: 'Snack'
    },
    {
      id: '6E112',
      airline: 'IndiGo',
      flightNo: '6E-112',
      origin: from, dest: to,
      originFull: `${from === 'BOM' ? 'Mumbai' : from === 'DEL' ? 'Delhi' : 'Bengaluru'} (${from})`,
      destFull: `${to === 'DEL' ? 'Delhi' : to === 'BOM' ? 'Mumbai' : 'Bengaluru'} (${to})`,
      price: Math.floor(Math.random() * 2500) + 3500,
      originalPrice: Math.floor(Math.random() * 2000) + 5500,
      duration: '2h 15m',
      time: { depart: '21:15', arrive: '23:30' },
      stops: 0,
      seats: Math.floor(Math.random() * 40) + 170,
      aircraft: 'A321neo',
      class: 'Economy',
      baggage: '15kg',
      meal: 'Included'
    }
  ];

  // Simulate API delay (realistic)
  setTimeout(() => {
    res.json({
      success: true,
      count: realisticFlights.length,
      data: realisticFlights,
      timestamp: new Date().toISOString()
    });
  }, 800);
});

// ========================================
// BOOKING API - Production Logging
// ========================================
app.post('/api/book', (req, res) => {
  const { flightId, name, email, phone } = req.body;
  
  if (!flightId || !name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Generate real booking ID
  const bookingId = `BK${Date.now()}${Math.floor(Math.random() * 1000)}`;
  
  // Production logging
  console.log(`\n✅ NEW BOOKING #${bookingId}`);
  console.log(`   Passenger: ${name} (${email})`);
  console.log(`   Flight: ${flightId}`);
  console.log(`   Phone: ${phone}`);
  console.log(`   Time: ${new Date().toISOString()}\n`);

  // Simulate email/send (production would integrate SendGrid)
  res.json({
    success: true,
    id: bookingId,
    message: 'Booking confirmed! E-ticket emailed.',
    nextSteps: [
      'Check email for e-ticket',
      'Arrive 2 hours early',
      'Web check-in opens 48hrs prior'
    ],
    pnr: bookingId.substring(0, 6).toUpperCase()
  });
});

// ========================================
// ADMIN / DEBUG ENDPOINTS (Production: Remove)
// ========================================
app.get('/api/debug', (req, res) => {
  res.json({
    routes: Object.keys(app._router.stack).length,
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// ========================================
// 404 HANDLER
// ========================================
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path });
});

// ========================================
// ERROR HANDLER
// ========================================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// ========================================
// START SERVER
// ========================================
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`\n✈️  IndiGo Air Premium Server`);
  console.log(`   Port: ${port}`);
  console.log(`   Health: http://localhost:${port}/health`);
  console.log(`   Flights: http://localhost:${port}/api/flights?from=BOM&to=DEL`);
  console.log(`   Static: http://localhost:${port}/ (App loads)`);
  console.log(`   Press Ctrl+C to stop\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated.');
    process.exit(0);  // ← ADD THIS LINE
  });
  
  setTimeout(() => process.exit(1), 10000);  // ← ADD TIMEOUT
});

// KEEP NODE ALIVE (prevents early exit)
process.stdin.resume();  // ← ADD THIS LINE
