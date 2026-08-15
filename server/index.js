const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDb } = require('./db');
const { seed } = require('./seed');

const pairsRouter = require('./routes/pairs');
const labelsRouter = require('./routes/labels');
const exportRouter = require('./routes/export');
const analyticsRouter = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/pairs', pairsRouter);
app.use('/api/labels', labelsRouter);
app.use('/api/export', exportRouter);
app.use('/api/analytics', analyticsRouter);

// Serve Client SPA (if built)
const clientDistPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send('RLHF Preference Labeling Tool API Server Running');
    }
  });
});

async function startServer() {
  try {
    console.log('[Server] Connecting to database & running schema initialization...');
    await initDb();
    console.log('[Server] Running database seeding check...');
    await seed();

    app.listen(PORT, () => {
      console.log(`=================================================`);
      console.log(`🚀 RLHF Preference Tool API Server running on port ${PORT}`);
      console.log(`=================================================`);
    });
  } catch (error) {
    console.error('[Server Start Error]:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
