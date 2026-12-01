// Лабораторная работа №6. Введение в Node.js и базовый сервер на Express
// Вариант 3. Тема "Генератор случайных чисел" (параметризуемый API)

const path = require("path");
const express = require("express");
const studentsRouter = require("./students-router");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

// Диапазон по умолчанию, если min или max не переданы
const DEFAULT_MIN = 1;
const DEFAULT_MAX = 100;

// Разбор query-параметра. Если параметра нет, возвращается значение по умолчанию.
// Допускается только положительное целое число, иначе возвращается null
function parsePositiveNumber(value, defaultValue) {
    if (value === undefined) {
        return defaultValue;
    }

    // Повторённый параметр (?min=1&min=2) приходит массивом, поэтому проверяется тип
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        return null;
    }

    const number = Number(value);
    if (!Number.isSafeInteger(number) || number <= 0) {
        return null;
    }

    return number;
}

// Случайное целое число от min до max включительно
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ---------- Маршруты ----------

// Главная страница
app.get("/", (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Страница "О себе"
app.get("/about", (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "about.html"));
});

// Состояние сервера (JSON ответ)
app.get("/api/status", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Случайное число в диапазоне: /api/random?min=10&max=50
app.get("/api/random", (req, res) => {
    const min = parsePositiveNumber(req.query.min, DEFAULT_MIN);
    const max = parsePositiveNumber(req.query.max, DEFAULT_MAX);

    if (min === null || max === null || max <= min) {
        res.status(400).json({ error: "Invalid parameters" });
        return;
    }

    res.json({
        number: getRandomNumber(min, max),
        range: [min, max],
        timestamp: new Date().toISOString()
    });
});

app.use("/api/students", studentsRouter);

// Статические файлы: стили, скрипты, изображения, manifest.json, service worker
app.use(express.static(PUBLIC_DIR));

// ---------- Запуск сервера ----------

function handleListenError(error) {
    if (error.code === "EADDRINUSE") {
        console.error(`Порт ${PORT} уже занят. Освободите порт или задайте другой: PORT=3001 npm start`);
    } else {
        console.error("Не удалось запустить сервер:", error.message);
    }
    process.exit(1);
}

// try/catch ловит ошибки, которые server.listen выбрасывает сразу (например, недопустимый номер порта).
// Занятый порт (EADDRINUSE) обнаруживается позже, асинхронно: Express передаёт эту ошибку в callback
try {
    app.listen(PORT, (error) => {
        if (error) {
            handleListenError(error);
            return;
        }
        console.log(`Server started on http://localhost:${PORT}`);
    });
} catch (error) {
    handleListenError(error);
}
