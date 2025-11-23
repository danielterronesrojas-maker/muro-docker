const API_URL = 'http://localhost:3000/messages';

async function cargarMensajes() {
    const response = await fetch(API_URL);
    const messages = await response.json();
    const messagesList = document.getElementById('listaMensaje');
    messagesList.innerHTML = '';
    messages.forEach (msg => {
        const li = document.createElement('li');
        li.textContent = `${msg.text} ( ${new Date(msg.fecha).toLocaleString()} )`;
        messagesList.appendChild(li);
    }
);
}


async function enviarMensaje() {
    const input = document.getElementById('mensajeInput');
    const text = input.value;
    if (!text) return;

    await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ text })
    });

    input.value = '';
}

cargarMensajes();