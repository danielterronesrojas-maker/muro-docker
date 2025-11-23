const express = require('express');
const {Pool} = require('pg');
const cors = require('cors');
const redis = require('redis');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

const redisClient = redis.createClient({
    url: process.env.REDIS_URL
})

redisClient.on('error', (err) => console.log('Redis Client Error', err));

(async () => {
    await redisClient.connect();
    console.log('Conectado a Redis');

    pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        text VARCHAR(255) NOT NULL,
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
);
})();

app.get('/messages', async (req , res) => {
    try {
        const cache = await redisClient.get('messages');
        if (cache) {
            console.log('Desde cache');
            return res.json(JSON.parse(cache));
        }

        console.log('Desde BD');
        const result = await pool.query('SELECT * FROM messages ORDER BY fecha DESC');
        const datos = result.rows;

        await redisClient.set('messages', JSON.stringify(datos)),{ EX: 60};

        res.json(datos);
    } catch (err) {
        console.log (err);
        res.status(500).send('Error del servidor');
    }
});

app.post('/messages', async (req, res) => {
    try { 
        const { text } = req.body;
        await pool.query('INSERT INTO messages (text) VALUES ($1)', [text]);

        await redisClient.del ('messages');

        res.json({ status: 'Mensaje guardado' });
    } catch (err) {
        console.log(err);
        res.status(500).send('Error del servidor');
    }
});

app.listen(PORT, () => console.log(`Api corriendo en puerto ${PORT}`));