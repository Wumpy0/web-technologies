// Лабораторная работа №6. Главная страница: запрос случайного числа у сервера (GET /api/random)

// Поиск элемента по id с проверкой существования
function getElement(id) {
    const element = document.getElementById(id);
    if (!element) {
        console.error("Элемент не найден: #" + id);
    }
    return element;
}

const form = getElement("random-form");
const minInput = getElement("min");
const maxInput = getElement("max");
const numberOutput = getElement("random-number");
const infoText = getElement("random-info");
const errorText = getElement("random-error");

function showError(message) {
    numberOutput.textContent = "-";
    infoText.textContent = "";
    errorText.textContent = message;
    errorText.hidden = false;
}

function showResult(data) {
    numberOutput.textContent = data.number;
    infoText.textContent = "Диапазон: от " + data.range[0] + " до " + data.range[1]
        + ". Получено: " + new Date(data.timestamp).toLocaleTimeString("ru-RU");
    errorText.hidden = true;
}

async function requestRandomNumber(event) {
    event.preventDefault();

    // Пустые поля не передаются, тогда сервер берёт значения по умолчанию
    const params = new URLSearchParams();
    if (minInput.value.trim() !== "") {
        params.set("min", minInput.value.trim());
    }
    if (maxInput.value.trim() !== "") {
        params.set("max", maxInput.value.trim());
    }

    const query = params.toString();
    const url = "/api/random" + (query ? "?" + query : "");

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            console.error("Ошибка API:", response.status, data.error);
            showError("Некорректные параметры. Min и max должны быть положительными целыми числами, max больше min.");
            return;
        }

        showResult(data);
    } catch (error) {
        // Сервер недоступен (например, нет сети): страница открыта из кеша service worker
        console.error("Не удалось получить число:", error);
        showError("Сервер недоступен. Генерация работает только при подключении к серверу.");
    }
}

if (form && minInput && maxInput && numberOutput && infoText && errorText) {
    form.addEventListener("submit", requestRandomNumber);
}
