require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const gmailRoutes = require('./routes/gmail.routes');
const userRoutes = require('./routes/user.routes');
const placementRoutes = require('./routes/placement.routes');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'NihongoStudy Backend API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/gmail', gmailRoutes);
app.use('/api/user', userRoutes);
app.use('/api/placement', placementRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Đã có lỗi xảy ra trên server.',
    requireOtp: err.requireOtp || false,
  });
});

app.listen(PORT, () => {
  console.log(`🐼 NihongoStudy Backend đang chạy tại http://localhost:${PORT}`);
});
