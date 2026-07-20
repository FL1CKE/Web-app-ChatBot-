// ============ ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ============
let userId = null;
let username = 'Гость';
let isTyping = false;

// ============ ЭЛЕМЕНТЫ DOM ============
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const welcomeModal = document.getElementById('welcomeModal');
const startBtn = document.getElementById('startBtn');
const usernameInput = document.getElementById('usernameInput');
const totalMessagesEl = document.getElementById('totalMessages');
const totalUsersEl = document.getElementById('totalUsers');
const suggestionChips = document.querySelectorAll('.suggestion-chip');

// ============ ИНИЦИАЛИЗАЦИЯ ============
document.addEventListener('DOMContentLoaded', () => {
    // Показываем модальное окно
    setTimeout(() => {
        welcomeModal.classList.remove('hidden');
    }, 500);
    
    // Обработчики событий
    startBtn.addEventListener('click', initUser);
    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Подсказки
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            messageInput.value = chip.textContent;
            sendMessage();
        });
    });
    
    // Автофокус
    usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            initUser();
        }
    });
    
    // Загружаем статистику
    loadStats();
});

// ============ ИНИЦИАЛИЗАЦИЯ ПОЛЬЗОВАТЕЛЯ ============
async function initUser() {
    const inputName = usernameInput.value.trim();
    if (inputName) {
        username = inputName;
    }
    
    try {
        const response = await fetch('/api/init', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username })
        });
        
        const data = await response.json();
        
        if (data.success) {
            userId = data.user_id;
            username = data.username;
            
            // Закрываем модальное окно
            welcomeModal.classList.add('hidden');
            
            // Показываем приветствие
            setTimeout(() => {
                addBotMessage(getWelcomeMessage());
            }, 300);
            
            // Фокус на поле ввода
            messageInput.focus();
            
            // Обновляем статистику
            loadStats();
        }
    } catch (error) {
        console.error('Ошибка инициализации:', error);
        alert('Не удалось подключиться к серверу');
    }
}

// ============ ОТПРАВКА СООБЩЕНИЯ ============
async function sendMessage() {
    const text = messageInput.value.trim();
    
    if (!text || isTyping) return;
    
    if (!userId) {
        alert('Сначала представьтесь!');
        return;
    }
    
    // Очищаем поле ввода
    messageInput.value = '';
    
    // Добавляем сообщение пользователя
    addUserMessage(text);
    
    // Показываем индикатор печати
    showTypingIndicator();
    
    try {
        const response = await fetch('/api/message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Убираем индикатор печати
            hideTypingIndicator();
            
            // Имитируем задержку для реалистичности
            await sleep(500);
            
            // Добавляем ответ бота
            addBotMessage(data.bot_response.content, true);
            
            // Обновляем статистику
            loadStats();
        }
    } catch (error) {
        hideTypingIndicator();
        console.error('Ошибка отправки:', error);
        addBotMessage('⚠ Произошла ошибка. Попробуйте ещё раз.');
    }
}

// ============ ДОБАВЛЕНИЕ СООБЩЕНИЙ ============
function addUserMessage(text) {
    const messageEl = createMessageElement(text, 'user', '👤');
    chatMessages.appendChild(messageEl);
    scrollToBottom();
}

function addBotMessage(text, animate = false) {
    const messageEl = createMessageElement(text, 'bot', '🤖');
    chatMessages.appendChild(messageEl);
    
    if (animate) {
        animateText(messageEl.querySelector('.message-text'), text);
    }
    
    scrollToBottom();
}

function createMessageElement(text, type, avatar) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-text">${escapeHtml(text)}</div>
            <span class="message-time">${timeStr}</span>
        </div>
    `;
    
    return messageDiv;
}

// ============ АНИМАЦИЯ ПЕЧАТИ ============
function animateText(element, fullText) {
    element.textContent = '';
    let index = 0;
    const speed = 20; // миллисекунды на символ
    
    function typeChar() {
        if (index < fullText.length) {
            element.textContent += fullText[index];
            index++;
            scrollToBottom();
            setTimeout(typeChar, speed);
        }
    }
    
    typeChar();
}

// ============ ИНДИКАТОР ПЕЧАТИ ============
function showTypingIndicator() {
    isTyping = true;
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot typing-message';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

function hideTypingIndicator() {
    isTyping = false;
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// ============ СТАТИСТИКА ============
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const data = await response.json();
        
        animateCounter(totalMessagesEl, parseInt(totalMessagesEl.textContent), data.total_messages);
        animateCounter(totalUsersEl, parseInt(totalUsersEl.textContent), data.total_users);
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

function animateCounter(element, from, to) {
    const duration = 1000;
    const steps = 20;
    const stepValue = (to - from) / steps;
    const stepTime = duration / steps;
    
    let current = from;
    let step = 0;
    
    const timer = setInterval(() => {
        step++;
        current += stepValue;
        
        if (step >= steps) {
            element.textContent = to;
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, stepTime);
}

// ============ ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ============
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getWelcomeMessage() {
    return `Привет, ${username}! 👋

Я AL (Full Version) - твой умный ассистент. 🧠

Что я умею:
1. 📋 **Полная база знаний** (ИИ в РК, Python, Космос, животные, хабы, спорт и многое другое).
2. 🧮 **Математика** словами ('пять плюс пять') и цифрами ('2+2*5').
3. 🌤️ **Погода** ('погода Атырау', 'погода Москва').
4. 💰 **Курсы валют** ('100 долларов в тенге', 'курс евро').
5. 📰 **Новости** ('новости', 'новости технологий', 'новости спорта', 'новости игр').
6. 🏙️ **Игра в города** - напиши 'играть в города'!
7. 💬 **Разговор** - могу поддержать беседу!

Попробуй: «играть в города», «100 долларов в тенге» или «новости»!`;
}

// ============ ПАСХАЛКИ И ЭФФЕКТЫ ============
// Случайные частицы при отправке сообщения
sendBtn.addEventListener('click', () => {
    createParticleBurst(sendBtn);
});

function createParticleBurst(element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    for (let i = 0; i < 6; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.background = 'var(--accent-primary)';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        
        document.body.appendChild(particle);
        
        const angle = (Math.PI * 2 * i) / 6;
        const velocity = 100;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        let x = 0, y = 0;
        let opacity = 1;
        
        const animate = () => {
            x += vx / 60;
            y += vy / 60;
            opacity -= 0.02;
            
            particle.style.transform = `translate(${x}px, ${y}px)`;
            particle.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        requestAnimationFrame(animate);
    }
}

// Конфетти при первом сообщении
let firstMessageSent = false;
const originalSendMessage = sendMessage;

sendMessage = async function() {
    await originalSendMessage();
    
    if (!firstMessageSent) {
        firstMessageSent = true;
        setTimeout(() => {
            createConfetti();
        }, 1000);
    }
};

function createConfetti() {
    const colors = ['#00d9ff', '#0099ff', '#667eea', '#764ba2'];
    
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-10px';
            confetti.style.width = '8px';
            confetti.style.height = '8px';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            
            document.body.appendChild(confetti);
            
            let y = -10;
            let x = parseFloat(confetti.style.left);
            let rotation = 0;
            const rotationSpeed = (Math.random() - 0.5) * 10;
            const drift = (Math.random() - 0.5) * 2;
            
            const fall = () => {
                y += 3;
                x += drift;
                rotation += rotationSpeed;
                
                confetti.style.top = y + 'px';
                confetti.style.left = x + 'px';
                confetti.style.transform = `rotate(${rotation}deg)`;
                
                if (y < window.innerHeight) {
                    requestAnimationFrame(fall);
                } else {
                    confetti.remove();
                }
            };
            
            requestAnimationFrame(fall);
        }, i * 50);
    }
}

// Подсветка лого при получении сообщения
function highlightLogo() {
    const logo = document.querySelector('.logo');
    logo.style.filter = 'drop-shadow(0 0 30px var(--accent-primary))';
    
    setTimeout(() => {
        logo.style.filter = '';
    }, 500);
}

// Звуковые эффекты (опционально)
const playSound = (type) => {
    // Можно добавить звуки для отправки/получения сообщений
    // const audio = new Audio(`/static/sounds/${type}.mp3`);
    // audio.volume = 0.3;
    // audio.play().catch(() => {});
};