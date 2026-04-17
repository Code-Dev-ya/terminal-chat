from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from database import save_message, get_all_messages
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

connected_clients: list[WebSocket] = []

@app.get("/")
def root():
    return {"status": "LINK://ONLINE"}

@app.get("/history")
def history():
    return get_all_messages()

@app.websocket("/ws/{username}")
async def websocket_endpoint(websocket: WebSocket, username: str):
    await websocket.accept()  
    connected_clients.append(websocket)

    messages = get_all_messages()
    for msg in messages:
        await websocket.send_text(f"{msg['username']}::{msg['content']}::{msg['timestamp']}")

    try:
        while True:
            message = await websocket.receive_text()
            save_message(username, message)
            timestamp = datetime.now().isoformat()
            for client in connected_clients:
                await client.send_text(f"{username}::{message}::{timestamp}")

    except WebSocketDisconnect:
        connected_clients.remove(websocket)