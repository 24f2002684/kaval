require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./seed/seedDatabase');

const authRoutes = require('./routes/auth');
const householdRoutes = require('./routes/households');
const monitoringRoutes = require('./routes/monitoring');
const alertRoutes = require('./routes/alerts');
const shelterRoutes = require('./routes/shelters');
const smsRoutes = require('./routes/sms');
const sosRoutes = require('./routes/sos');
const authorityRoutes = require('./routes/authority');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'OCTUS Express Backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/households', householdRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/authority', authorityRoutes);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] OCTUS Express API running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
