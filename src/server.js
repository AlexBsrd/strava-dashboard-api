// Démarrage hors de Vercel (Docker) : Vercel, lui, importe directement api/index.js
const mongoose = require('mongoose');
const app = require('../api/index');
const { checkInactiveSessions } = require('./models/session.model');

const PORT = process.env.PORT || 3000;
const CHECK_HOUR_UTC = 3; // même heure que le cron de vercel.json

app.get('/api/health', (req, res) => {
    res.status(mongoose.connection.readyState === 1 ? 200 : 503).send();
});

const scheduleSessionCheck = () => {
    const next = new Date();
    next.setUTCHours(CHECK_HOUR_UTC, 0, 0, 0);
    if (next <= new Date()) {
        next.setUTCDate(next.getUTCDate() + 1);
    }
    setTimeout(async () => {
        await checkInactiveSessions();
        scheduleSessionCheck();
    }, next - Date.now());
    console.log(`[CHECK] Prochaine vérification des sessions : ${next.toISOString()}`);
};

app.listen(PORT, () => {
    console.log(`API démarrée sur le port ${PORT}`);
    scheduleSessionCheck();
});
