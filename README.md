# 🤖 AL Ultimate AI - Web Version

Полнофункциональный веб-чат-бот на Flask с JavaScript фронтендом, базой данных SQLite и красивыми анимациями.

---

## 📁 Структура проекта

```
project/
│
├── app.py                  # Flask backend с API и логикой бота
├── requirements.txt        # Python зависимости
│
├── templates/
│   └── index.html         # HTML шаблон интерфейса
│
├── static/
│   ├── styles.css         # CSS стили и анимации
│   └── script.js          # JavaScript логика фронтенда
│
└── chatbot.db             # SQLite база данных (создаётся автоматически)
```

---

## 🚀 Как запустить

### 1. Установите зависимости

```bash
pip install -r requirements.txt
```

### 2. Запустите приложение

```bash
python app.py
```

### 3. Откройте в браузере

```
http://localhost:5000
```

---

## 🗄️ База данных

### Структура БД (SQLite):

#### Таблица `User`
| Поле       | Тип      | Описание                |
|------------|----------|-------------------------|
| id         | Integer  | Primary Key             |
| username   | String   | Имя пользователя        |
| created_at | DateTime | Дата регистрации        |

#### Таблица `Message`
| Поле      | Тип      | Описание                |
|-----------|----------|-------------------------|
| id        | Integer  | Primary Key             |
| user_id   | Integer  | Foreign Key → User      |
| content   | Text     | Текст сообщения         |
| is_bot    | Boolean  | True если от бота       |
| timestamp | DateTime | Время отправки          |

#### Таблица `KnowledgeBase`
| Поле     | Тип     | Описание              |
|----------|---------|-----------------------|
| id       | Integer | Primary Key           |
| key      | String  | Ключ темы             |
| content  | Text    | Содержание статьи     |
| category | String  | Категория (tech, science...) |

---

## 🔗 Как всё связано

### Backend (Flask) ↔️ Database (SQLite)

```python
# app.py использует SQLAlchemy ORM для работы с БД

# Создание пользователя
user = User(username="Иван")
db.session.add(user)
db.session.commit()

# Сохранение сообщения
message = Message(
    user_id=user.id, 
    content="Привет!", 
    is_bot=False
)
db.session.add(message)
db.session.commit()
```

### Frontend (JavaScript) ↔️ Backend (Flask)

```javascript
// script.js отправляет AJAX запросы к Flask API

// Инициализация пользователя
fetch('/api/init', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username: 'Иван'})
})
.then(res => res.json())
.then(data => {
    console.log('User ID:', data.user_id);
});

// Отправка сообщения
fetch('/api/message', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({message: 'Привет!'})
})
.then(res => res.json())
.then(data => {
    console.log('Ответ бота:', data.bot_response.content);
});
```

### HTML ↔️ CSS ↔️ JavaScript

```
index.html (структура)
    ↓
styles.css (стили и анимации)
    ↓
script.js (интерактивность)
```

---

## 🎨 Основные анимации

### 1. **Фоновые частицы**
```css
/* Плавающие точки на фоне */
@keyframes float-up {
    0% { bottom: -10%; opacity: 0; }
    50% { opacity: 0.7; }
    100% { bottom: 110%; opacity: 0; }
}
```

### 2. **Появление сообщений**
```css
@keyframes slideIn {
    from { 
        opacity: 0; 
        transform: translateY(20px); 
    }
    to { 
        opacity: 1; 
        transform: translateY(0); 
    }
}
```

### 3. **Индикатор печати**
```css
@keyframes typing {
    0%, 60%, 100% { 
        transform: translateY(0); 
        opacity: 0.5; 
    }
    30% { 
        transform: translateY(-10px); 
        opacity: 1; 
    }
}
```

### 4. **Пульсация статуса**
```css
@keyframes pulse-dot {
    0%, 100% { 
        box-shadow: 0 0 0 0 rgba(0, 255, 136, 0.7); 
    }
    50% { 
        box-shadow: 0 0 0 10px rgba(0, 255, 136, 0); 
    }
}
```

### 5. **Анимация печати текста**
```javascript
// В script.js
function animateText(element, fullText) {
    let index = 0;
    function typeChar() {
        if (index < fullText.length) {
            element.textContent += fullText[index];
            index++;
            setTimeout(typeChar, 20);
        }
    }
    typeChar();
}
```

---

## 📡 API Endpoints

### `POST /api/init`
**Инициализация пользователя**

Request:
```json
{
    "username": "Иван"
}
```

Response:
```json
{
    "success": true,
    "user_id": 1,
    "username": "Иван"
}
```

---

### `POST /api/message`
**Отправка сообщения**

Request:
```json
{
    "message": "Что такое Python?"
}
```

Response:
```json
{
    "success": true,
    "user_message": {
        "id": 1,
        "content": "Что такое Python?",
        "timestamp": "2024-02-06T12:00:00"
    },
    "bot_response": {
        "id": 2,
        "content": "🐍 Python — высокоуровневый язык...",
        "timestamp": "2024-02-06T12:00:01"
    }
}
```

---

### `GET /api/history`
**История сообщений**

Response:
```json
{
    "messages": [
        {
            "id": 1,
            "content": "Привет!",
            "is_bot": false,
            "timestamp": "2024-02-06T12:00:00"
        },
        {
            "id": 2,
            "content": "Привет! 👋",
            "is_bot": true,
            "timestamp": "2024-02-06T12:00:01"
        }
    ]
}
```

---

### `GET /api/stats`
**Статистика**

Response:
```json
{
    "total_users": 5,
    "total_messages": 127,
    "knowledge_items": 4
}
```

---

## 🎯 Особенности

### ✅ Что умеет бот:

1. **Математика словами**
   - "пять плюс три" → 8
   - "умножь семь на два" → 14

2. **Математика цифрами**
   - 2+2*5 → 12
   - sqrt(16) → 4.0

3. **Поиск в Wikipedia**
   - "Найди космос"
   - "Что такое Python"

4. **База знаний**
   - Python, AI, космос, Apple
   - ИИ в Казахстане
   - Atyrau Hub, Astana Hub

5. **Синонимы и алиасы**
   - "питон" → Python
   - "эпл" → Apple
   - "вселенная" → космос

---

## 🎨 Цветовая схема

```css
--bg-primary: #0a0e27       /* Основной фон */
--bg-secondary: #16213e     /* Панели */
--accent-primary: #00d9ff   /* Акцент */
--user-bubble: #005f99      /* Пузырь пользователя */
--bot-bubble: #2b2b40       /* Пузырь бота */
```

---

## 🔧 Расширение функционала

### Добавление новых тем в базу знаний:

```python
# В app.py в словаре KNOWLEDGE_DATA добавьте:
"новая_тема": {
    "content": "Текст статьи...",
    "category": "science"
}
```

### Добавление синонимов:

```python
# В словаре ALIASES:
"синоним": "ключ_темы"
```

---

## 🐛 Отладка

### Проверка БД:
```bash
sqlite3 chatbot.db
> SELECT * FROM user;
> SELECT * FROM message;
> SELECT * FROM knowledge_base;
```

### Логи Flask:
```python
# В app.py включите debug режим
app.run(debug=True)
```

---

## 📱 Адаптивность

Интерфейс автоматически адаптируется под:
- 💻 Десктоп (1200px+)
- 📱 Планшет (768px - 1200px)
- 📱 Мобильный (<768px)

---

## 🚀 Production режим

Для продакшена используйте:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

---

## 📝 Лицензия

Свободное использование и модификация.

---

## 👨‍💻 Автор

Eldar Mursalimov

GitHub: https://github.com/FL1CKE

## Contributing

Suggestions, bug reports and improvements are welcome.
Feel free to open an issue or submit a pull request.

Создано на базе оригинального AL ChatBot (CustomTkinter)
Портировано на Flask + JavaScript + SQLite
