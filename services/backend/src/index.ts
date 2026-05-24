import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { generateOutfitRouter } from './routes/generate-outfit.js';

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000' }));
app.use(express.json({ limit: '12mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fitmm-backend' });
});

app.use('/api/generate-outfit', generateOutfitRouter);

app.listen(port, () => {
  console.log(`FitMM backend listening on http://localhost:${port}`);
});
