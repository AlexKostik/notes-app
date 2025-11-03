import { createServer } from 'node:http';
import { createNote, deleteNote, getAllNotes } from './db.js';

const hostname = '127.0.0.1';
const port = 3000;

const server = createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    console.log(`URL - ${req.url} Method - ${req.method}`);

    if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.statusCode = 204;
        res.end();
        return;
    }

    if (req.url === '/notes' && req.method === 'GET') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(getAllNotes()));
        return;
    }

    if (req.url === '/notes' && req.method === 'POST') {
        let body = [];
        req.on('data', chunk => body.push(chunk));
        req.on('end', () => {
            const buffer = Buffer.concat(body);
            const rawDataString = buffer.toString();
            try {
                const data = JSON.parse(rawDataString);
                const createdNote = createNote(data);
                res.statusCode = 201;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(createdNote));
            } catch (error) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ message: "Неверный JSON" }));
            }
        });
        return;
    }

    if (req.url === '/notes' && req.method === 'DELETE') {
        let body = [];
        req.on('data', chunk => body.push(chunk));
        req.on('end', () => {
            const buffer = Buffer.concat(body);
            const rawDataString = buffer.toString();
            const data = JSON.parse(rawDataString);
            const result = deleteNote(data.id);
            if (!result) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ message: "Нужен ID" }));
                return;
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ message: "Заметка удалена" }));
        });
        return;
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: "404. Не найдено" }));
});

server.listen(port, hostname, () => {
    console.log(`Сервер запущен на http://${hostname}:${port}/notes`);
    console.log('Сайт доступен по адресу http://127.0.0.1:5500/frontend/');
});
