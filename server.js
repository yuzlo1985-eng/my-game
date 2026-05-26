// ============================================================
// Сервер сетевой игры
// Запускается командой: node server.js
// После запуска открой http://localhost:3000 в браузере
// ============================================================

// Подключаем (импортируем) нужные библиотеки
const express = require('express');           // веб-сервер
const http = require('http');                  // встроенный http-модуль Node.js
const { Server } = require('socket.io');       // связь в реальном времени

// Создаём приложение Express, HTTP-сервер и Socket.IO-сервер
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Раздаём файлы из папки public/ всем браузерам, которые к нам приходят
// (то есть index.html и любые картинки/скрипты внутри public)
app.use(express.static('public'));

// Объект, где мы храним всех подключённых игроков:
// ключ — id игрока (его выдаёт Socket.IO),
// значение — { x, y, color } — его координаты и цвет квадрата
const players = {};

// Маленький помощник: случайный яркий цвет (через HSL)
function randomColor() {
  const hue = Math.floor(Math.random() * 360);
  return `hsl(${hue}, 80%, 55%)`;
}

// Самое главное: что происходит, когда кто-то подключается к серверу
io.on('connection', (socket) => {
  console.log('Игрок подключился:', socket.id);

  // Создаём для нового игрока запись в случайном месте поля
  players[socket.id] = {
    x: Math.floor(Math.random() * 700) + 50,
    y: Math.floor(Math.random() * 500) + 50,
    color: randomColor(),
  };

  // Сразу рассылаем ВСЕМ актуальный список игроков
  // (новичок узнает, кто уже в игре; старички узнают про новичка)
  io.emit('players', players);

  // Когда этот игрок присылает событие 'move' со своими новыми координатами —
  // обновляем их у себя и рассылаем всем
  socket.on('move', (pos) => {
    if (players[socket.id]) {
      players[socket.id].x = pos.x;
      players[socket.id].y = pos.y;
      io.emit('players', players);
    }
  });

  // Когда игрок отключился (закрыл вкладку или потерял интернет) —
  // удаляем его из списка и сообщаем остальным
  socket.on('disconnect', () => {
    console.log('Игрок отключился:', socket.id);
    delete players[socket.id];
    io.emit('players', players);
  });
});

// Запускаем сервер на порту 3000.
// На хостинге (Render) порт задаётся переменной окружения PORT — учитываем это.
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
