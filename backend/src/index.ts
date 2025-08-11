import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import authRoutes from './routes/authRoutes';
import vehicleRoutes from './routes/vehicleRoutes';
import serviceRoutes from './routes/serviceRoutes';

dotenv.config();
const app = express();

const { DB_HOST, DB_USER, DB_PASS, DB_DATABASE } = process.env;

app.use(cors());
app.use(express.json());


if (!DB_HOST || !DB_USER || !DB_PASS || !DB_DATABASE) {
  throw new Error('Missing required database environment variables');
}


const pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_DATABASE
});

app.get('/api/test', async (req, res) => {
    const [rows] = await pool.query('SELECT NOW() as now');
    res.json(rows);
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/services', serviceRoutes);

app.listen(5000, () => {
    console.log('Backend running on port 5000');
})