import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, sequelize } from './config/db.js'; // SQL Connection import kiya
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import { ensureFirstAdmin } from './data/seedAdmin.js';

const app = express();

// CORS configuration (Dono ports ko allow karne ke liye hum origin badal sakte hain ya filter laga sakte hain)
app.use(cors({ 
  origin: [
    process.env.CLIENT_ORIGIN || 'http://localhost:5173', 
    'http://localhost:5174' // Naya Dashboard portal port bhi add kar diya
  ], 
  credentials: true 
}));

app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;

// NEW: SQL Database Connection & Server Start
const startServer = async () => {
  try {
    // 1. Database se connect karein
    await connectDB();

    // 2. Models ko Database ke saath sync karein (Tables create karein agar nahi hain)
    // { alter: true } se agar schema me koi change hoga toh table auto-update ho jayegi
    await sequelize.sync({ alter: true });
    console.log('Database tables synced successfully.');

    // 3. Admin user check karein (Hum is file ko bhi SQL ke mutabik baad me check karenge)
    try {
      await ensureFirstAdmin();
    } catch (seedErr) {
      console.warn('Admin seeding skipped or pending modification:', seedErr.message);
    }

    // 4. Server Start karein
    app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));

  } catch (error) {
    console.error('❌ Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();