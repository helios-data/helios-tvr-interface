from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from app.sources.fake import fake_data_stream #the fake data
from app.sources.helios import helios_data_stream
from app import config

app = FastAPI()

def get_stream(): 
    source = config.TVR_SOURCE
    if source == "fake": 
        return fake_data_stream()
    if source == "helios": 
        host = config.HELIOS_HOST
        port = config.HELIOS_PORT
        return helios_data_stream(host, port)
    raise ValueError(f"Unknown TVR_SOURCE: {source}")

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected")
    try:
        async for message in get_stream(): #loop through helios data
            await websocket.send_json(message)
    except WebSocketDisconnect:
        print("Client disconnected")  # browser tab close