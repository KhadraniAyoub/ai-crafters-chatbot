const express = require('express');
const app = express();
const PORT = process.env.PORT || 8080;

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy' });
});

app.get('/', (req, res) => {
    res.json({ message: 'AI Crafters FAQ Chatbot', status: 'running' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
