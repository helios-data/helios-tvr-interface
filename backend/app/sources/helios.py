from helios import HeliosClient
import betterproto2
from datetime import datetime, timezone

from helios.generated.helios.tvr import (
    SystemStatus,
    TelemetryState
)

LABELS = {
    "telemetry": TelemetryState, 
    "system_status": SystemStatus
}

#decode the packet/event from helios 
def decode(event) -> dict | str: 
    #message -> dict (event already in bytes)
    packet_type = LABELS.get(event.event_name) #get the type
    if packet_type: 
        decoded = packet_type.parse(event.data)
        return decoded.to_dict(casing=betterproto2.Casing.SNAKE, include_default_values=True)
    #if None 
    return event.data.hex()

#shape: type, source_address, event_name, timestamp, data 
def to_message(event) -> dict:
    return {
        "type": "event",
        "id": event.id,
        "event_name": event.event_name, 
        "source_address": event.source_address,
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds"),
        "data": decode(event),
    }

#connect the backend to the helios + asking 
async def helios_data_stream(
        address: str = '127.0.0.1', 
        port: int = 5055, 
        uri: str = 'Helios.Services.Interface'): 
    client = HeliosClient(address, port, uri)
    await client.connect()
    yield {"type": "status", "helios": "connected"} #connected

    #subscribe to all ('*') channels
    #sample pattern from helios/client.py 237-241
    async with client.subscribe_event(address="*", event_name="*", queue_maxlen=100) as subscription:
        async for event in subscription:
            yield to_message(event)


    