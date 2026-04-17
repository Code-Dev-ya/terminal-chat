let username = null;
let socket = null;

// check if user already chose their name
if (localStorage.getItem('username')) {
    username = localStorage.getItem('username');
    startChat();
}

function setUser(name) {
    username = name;
    localStorage.setItem('username', name);
    startChat();
}

function startChat() {
    document.getElementById('login').classList.add('hidden');
    document.getElementById('chat').classList.remove('hidden');
    document.getElementById('prefix').textContent = username + ' >';
    connectWebSocket();
}

function connectWebSocket() {
    socket = new WebSocket(`ws://127.0.0.1:8000/ws/${username}`);

    socket.onopen = () => {
    const status = document.getElementById('status');
    status.textContent = '● CONNECTED';
    status.classList.add('online');
    };

    socket.onmessage = (event) => {
    const [who, content, timestamp] = event.data.split('::');
    renderMessage(who, content, timestamp);
    };

    socket.onclose = () => {
    const status = document.getElementById('status');
    status.textContent = '● DISCONNECTED';
    status.classList.remove('online');

    // auto reconnect after 3 seconds
    setTimeout(connectWebSocket, 3000);
    };
}

function renderMessage(who, content, timestamp) {
    const messages = document.getElementById('messages');
    const div = document.createElement('div');

    const isMine = who === username;
    div.classList.add('msg', isMine ? 'mine' : 'hers');

    const time = new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
    });

    div.innerHTML = `<span class="time">[${time}]</span><span class="who">${who} ></span>${content}`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if (!text || !socket) return;

    socket.send(text);
    input.value = '';
    input.focus();
}

// send on Enter key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});