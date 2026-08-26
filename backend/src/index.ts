import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import diagnosisRoutes from './routes/diagnosisRoutes';
import authRoutes from './routes/authRoutes';
import knowledgeRoutes from './routes/knowledgeRoutes';
import { getPool } from './config/db';

dotenv.config();

const app = express();

app.use(cors());

// health ANTES de express.json, así nunca lo rompe el parser
app.get('/health', (_req, res) => {
  console.log('GET /health');
  res.json({ status: 'ok' });
});

app.use(express.json());

// logger global
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// ruta de eco para ver qué manda Postman SIN auth
app.post('/debug/echo', (req, res) => {
  console.log('/debug/echo BODY:', req.body);
  res.json({
    message: 'Echo desde backend SE-SRA',
    body: req.body,
  });
});

app.use('/api/diagnosis', diagnosisRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/knowledge', knowledgeRoutes);

// 404 catch-all
app.use((req, res) => {
  return res.status(404).json({
    message: 'Ruta no encontrada en SE-SRA backend',
    method: req.method,
    path: req.path,
  });
});

// deja este puerto distinto para estar seguro
const port = 4000;

app.listen(port, async () => {
  console.log(`SE-SRA backend running on port ${port}`);

  try {
    await getPool();
    console.log('🟢 DB ready to work');
  } catch (err) {
    console.error('🔴 Cannot connect to db', err);
  }
});
