# 🧪 Примеры использования AL Ultimate AI Web

## 📝 Тестовые сценарии

### 1️⃣ Первый запуск

```bash
# Установка зависимостей
pip install -r requirements.txt

# Запуск сервера
python app.py

# Вывод в консоли:
# * Running on http://0.0.0.0:5000
# * Restarting with stat
# * Debugger is active!
```

Откройте браузер: `http://localhost:5000`

---

### 2️⃣ Регистрация пользователя

**Сценарий:**
1. Появляется модальное окно "Добро пожаловать!"
2. Вводим имя: "Тестовый Пользователь"
3. Нажимаем "Начать чат"

**Что происходит в фоне:**
```javascript
// Frontend (script.js)
fetch('/api/init', {
    method: 'POST',
    body: JSON.stringify({
        username: "Тестовый Пользователь"
    })
})

// Backend создаёт запись в БД:
// INSERT INTO user (username, created_at) VALUES ('Тестовый Пользователь', '2024-02-06 12:00:00')
```

**Результат:**
- Модальное окно закрывается
- Появляется приветственное сообщение от бота
- Статистика обновляется: +1 пользователь

---

### 3️⃣ Тест математики словами

**Ввод:** "пять плюс три"

**Логика обработки:**
```python
# Backend (BotLogic.parse_natural_math)
1. Распознаёт "пять" → 5
2. Распознаёт "три" → 3
3. Находит операцию "плюс" → +
4. Вычисляет: 5 + 3 = 8
5. Возвращает: "🧮 Результат: 8"
```

**Ответ бота:** "🧮 Результат: 8"

---

### 4️⃣ Тест математики цифрами

**Ввод:** "2+2*5"

**Логика обработки:**
```python
# Backend (BotLogic.solve_math)
1. Проверяет regex: только цифры и операторы
2. Вычисляет через eval: 2 + (2 * 5) = 12
3. Возвращает: "🔢 Ответ: 12"
```

**Ответ бота:** "🔢 Ответ: 12"

---

### 5️⃣ Поиск в базе знаний

**Ввод:** "Что такое Python?"

**Логика обработки:**
```python
# Backend (BotLogic.get_response)
1. Ищет в ALIASES: "что такое" → триггер поиска
2. Очищает запрос: "python"
3. Ищет в ALIASES: "питон" → "python"
4. Ищет в KnowledgeBase: key="python"
5. Находит статью
6. Возвращает контент
```

**Ответ бота:** 
```
🐍 **Python** — высокоуровневый язык программирования...

📌 **Где применяется Python:**
• **Веб-разработка:** Django, Flask, FastAPI
• **Аналитика данных:** NumPy, pandas, Matplotlib
...
```

---

### 6️⃣ Поиск в Wikipedia

**Ввод:** "Найди космос"

**Логика обработки:**
```python
# Backend (BotLogic.search_wikipedia)
1. Определяет язык: "космос" содержит кириллицу → ru
2. Запрос к API: https://ru.wikipedia.org/w/api.php
3. Параметры:
   - action: query
   - prop: extracts
   - titles: космос
4. Получает первый абзац статьи
5. Обрезает до 800 символов
6. Возвращает с форматированием
```

**Ответ бота:**
```
🌐 **Википедия (космос):**

Космос — всё пространство за пределами атмосферы Земли...
[текст из Wikipedia]
```

---

### 7️⃣ Проверка статистики

**Действие:** Отправка нескольких сообщений

**Что происходит:**
```javascript
// Frontend автоматически вызывает loadStats()

fetch('/api/stats')
.then(res => res.json())
.then(data => {
    // Анимированное обновление счётчиков
    animateCounter(totalMessagesEl, 0, data.total_messages);
    animateCounter(totalUsersEl, 0, data.total_users);
});
```

**Результат:**
- Счётчик "сообщений" увеличивается с анимацией
- Счётчик "пользователей" обновляется

---

## 🎬 Визуальные эффекты

### Анимация при первом сообщении

```javascript
// После отправки первого сообщения
if (!firstMessageSent) {
    firstMessageSent = true;
    createConfetti(); // 🎉 Конфетти падает с верха экрана
}
```

**Эффект:**
- 30 цветных кружков
- Случайные цвета: синий, голубой, фиолетовый
- Падают сверху вниз с вращением
- Исчезают при достижении низа

---

### Burst эффект при отправке

```javascript
sendBtn.addEventListener('click', () => {
    createParticleBurst(sendBtn);
});
```

**Эффект:**
- 6 частиц вылетают из кнопки
- Разлетаются в разные стороны
- Постепенно исчезают

---

### Typing индикатор

**Когда отправляете сообщение:**

```
[Ваше сообщение появляется]
    ↓
[Бот показывает "...""]
    ↓ (задержка 500ms)
[Ответ бота печатается посимвольно]
```

---

## 🧪 Тестирование API через curl

### Создание пользователя

```bash
curl -X POST http://localhost:5000/api/init \
  -H "Content-Type: application/json" \
  -d '{"username":"TestUser"}'
```

**Ответ:**
```json
{
  "success": true,
  "user_id": 1,
  "username": "TestUser"
}
```

---

### Отправка сообщения

```bash
curl -X POST http://localhost:5000/api/message \
  -H "Content-Type: application/json" \
  -H "Cookie: session=<session_cookie>" \
  -d '{"message":"Привет!"}'
```

**Ответ:**
```json
{
  "success": true,
  "user_message": {
    "id": 1,
    "content": "Привет!",
    "timestamp": "2024-02-06T12:00:00"
  },
  "bot_response": {
    "id": 2,
    "content": "Привет! 👋 Чем могу помочь?",
    "timestamp": "2024-02-06T12:00:01"
  }
}
```

---

### Получение статистики

```bash
curl http://localhost:5000/api/stats
```

**Ответ:**
```json
{
  "total_users": 1,
  "total_messages": 2,
  "knowledge_items": 4
}
```

---

## 📊 Проверка базы данных

### Через SQLite CLI

```bash
sqlite3 chatbot.db
```

**Команды:**

```sql
-- Все пользователи
SELECT * FROM user;

-- Все сообщения
SELECT * FROM message;

-- Сообщения конкретного пользователя
SELECT content, is_bot, timestamp 
FROM message 
WHERE user_id = 1 
ORDER BY timestamp;

-- База знаний
SELECT key, category FROM knowledge_base;

-- Статистика
SELECT 
    (SELECT COUNT(*) FROM user) as users,
    (SELECT COUNT(*) FROM message) as messages,
    (SELECT COUNT(*) FROM knowledge_base) as knowledge;
```

---

### Через Python

```python
from app import app, db, User, Message, KnowledgeBase

with app.app_context():
    # Все пользователи
    users = User.query.all()
    for user in users:
        print(f"{user.id}: {user.username}")
    
    # Последние 5 сообщений
    messages = Message.query.order_by(Message.timestamp.desc()).limit(5).all()
    for msg in messages:
        sender = "БОТ" if msg.is_bot else "USER"
        print(f"[{sender}] {msg.content[:50]}")
    
    # База знаний
    kb = KnowledgeBase.query.all()
    for item in kb:
        print(f"{item.key} ({item.category})")
```

---

## 🎯 Интеграционное тестирование

### Полный сценарий использования

```python
# test_integration.py
import requests

BASE_URL = "http://localhost:5000"

# 1. Создание пользователя
session = requests.Session()
init_response = session.post(f"{BASE_URL}/api/init", json={
    "username": "IntegrationTest"
})
assert init_response.status_code == 200
user_data = init_response.json()
print(f"✅ Пользователь создан: {user_data['username']}")

# 2. Отправка математического запроса
msg_response = session.post(f"{BASE_URL}/api/message", json={
    "message": "пять плюс три"
})
assert msg_response.status_code == 200
msg_data = msg_response.json()
assert "🧮 Результат: 8" in msg_data['bot_response']['content']
print(f"✅ Математика работает: {msg_data['bot_response']['content']}")

# 3. Запрос из базы знаний
kb_response = session.post(f"{BASE_URL}/api/message", json={
    "message": "Что такое Python"
})
kb_data = kb_response.json()
assert "Python" in kb_data['bot_response']['content']
print(f"✅ База знаний работает")

# 4. Проверка статистики
stats_response = session.get(f"{BASE_URL}/api/stats")
stats_data = stats_response.json()
assert stats_data['total_messages'] >= 4
print(f"✅ Статистика: {stats_data}")

print("\n🎉 Все тесты пройдены!")
```

**Запуск:**
```bash
python test_integration.py
```

---

## 🐛 Отладка

### Включение debug режима

```python
# В app.py
if __name__ == '__main__':
    app.config['DEBUG'] = True
    app.run(debug=True, host='0.0.0.0', port=5000)
```

### Логирование запросов

```python
# В app.py добавить
import logging
logging.basicConfig(level=logging.DEBUG)

@app.before_request
def log_request():
    app.logger.debug(f"Request: {request.method} {request.path}")
    app.logger.debug(f"Data: {request.get_json()}")
```

### Browser DevTools

```javascript
// В консоли браузера
console.log('User ID:', userId);
console.log('Messages:', chatMessages.children.length);

// Отладка AJAX
fetch('/api/stats')
    .then(res => res.json())
    .then(data => console.table(data));
```

---

## 📈 Производительность

### Проверка скорости ответа

```javascript
// В script.js
const start = performance.now();

fetch('/api/message', {...})
    .then(res => {
        const end = performance.now();
        console.log(`Ответ получен за ${end - start}ms`);
        return res.json();
    });
```

**Ожидаемые результаты:**
- Математика: < 50ms
- База знаний: < 100ms
- Wikipedia: 500-2000ms (зависит от сети)

---

## 🚀 Production чеклист

```
☑ Отключить DEBUG режим
☑ Установить secret_key из env переменной
☑ Настроить CORS для конкретных доменов
☑ Использовать PostgreSQL вместо SQLite
☑ Добавить rate limiting
☑ Настроить HTTPS
☑ Минифицировать CSS/JS
☑ Использовать gunicorn/uwsgi
☑ Настроить nginx reverse proxy
☑ Добавить мониторинг (Sentry, etc.)
```

---

## 🎓 Обучающие примеры

### Добавление новой темы в базу знаний

```python
# В app.py
KNOWLEDGE_DATA = {
    # Существующие темы...
    
    "новая_тема": {
        "content": """
        🆕 **Новая тема**
        
        Описание вашей темы здесь...
        """,
        "category": "custom"
    }
}

# Добавить алиас
ALIASES = {
    # Существующие...
    "синоним": "новая_тема"
}
```

### Добавление нового API endpoint

```python
# В app.py
@app.route('/api/custom', methods=['POST'])
def custom_endpoint():
    data = request.json
    
    # Ваша логика
    result = process_custom_data(data)
    
    return jsonify({
        'success': True,
        'result': result
    })
```

### Добавление новой анимации

```css
/* В styles.css */
@keyframes myAnimation {
    0% { transform: scale(1); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
}

.my-element {
    animation: myAnimation 1s ease-in-out infinite;
}
```

---

## 💡 Полезные команды

```bash
# Очистка базы данных
rm chatbot.db
python app.py  # Создаст новую БД

# Просмотр структуры БД
sqlite3 chatbot.db .schema

# Экспорт данных
sqlite3 chatbot.db .dump > backup.sql

# Импорт данных
sqlite3 chatbot.db < backup.sql

# Проверка зависимостей
pip list

# Обновление зависимостей
pip install -r requirements.txt --upgrade
```
