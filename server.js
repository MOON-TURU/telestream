require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

// Sajikan file statis dari folder public
app.use(express.static('public'));

// Route untuk halaman utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint untuk mendapatkan daftar video
app.get('/api/videos', async (req, res) => {
    try {
        const response = await axios.get(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates`);
        const videos = [];

        if (response.data.ok && response.data.result) {
            for (const update of response.data.result) {
                const video = update.message?.video;
                if (video) {
                    videos.push({
                        file_id: video.file_id,
                        file_name: video.file_name || 'video.mp4',
                        mime_type: video.mime_type,
                        width: video.width,
                        height: video.height,
                        file_size: video.file_size
                    });
                }
            }
        }
        res.json({ videos });
    } catch (error) {
        console.error('Error fetching videos:', error.message);
        res.status(500).json({ error: 'Gagal mengambil video' });
    }
});

// Endpoint proxy untuk streaming video
app.get('/api/video/:file_id', async (req, res) => {
    const { file_id } = req.params;

    try {
        const fileRes = await axios.get(`https://api.telegram.org/bot8658273512:AAErDbL4Lf0khjlAtuPxvBjQ9-WCoGjide8/getFile?file_id=${file_id}`);
        if (!fileRes.data.ok) throw new Error('Gagal dapatkan file path');

        const filePath = fileRes.data.result.file_path;
        const fileUrl = `https://api.telegram.org/file/bot8658273512:AAErDbL4Lf0khjlAtuPxvBjQ9-WCoGjide8/${filePath}`;

        const response = await axios({
            method: 'GET',
            url: fileUrl,
            responseType: 'stream'
        });

        res.setHeader('Content-Type', response.headers['content-type']);
        response.data.pipe(res);
    } catch (error) {
        console.error('Error streaming video:', error.message);
        res.status(500).json({ error: 'Gagal streaming video' });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});