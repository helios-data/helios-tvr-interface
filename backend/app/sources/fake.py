#fake data generator: build real helios.tvr protobuf messages
#so frontend gets the same shape the real Helios data will have
import asyncio
import random
from datetime import datetime, timezone
import math

from helios.generated.helios.tvr import (
    FlightState,
    ImuSample,
    NavState,
    Power,
    Quaternion,
    SystemStatus,
    TelemetryState,
    Vec3,
    Motor,
    Actuator, 
    ControlOutput, 
    Vec2,
)

from app.translate import translate

SOURCE_ADDRESS = "tvr.fc" #placeholder until have real address

def to_data(message: TelemetryState | SystemStatus) -> dict:
    #message -> bytes -> message -> dict
    decoded = type(message).parse(bytes(message))
    return translate(decoded)

#shape: type, source_address, event_name, timestamp, data 
def make_event(event_id: int, event_name: str, message: TelemetryState | SystemStatus) -> dict:
    #wrap one sensor reading in the same shape as helios event 
    return {
        "type": "event",
        "id": event_id,
        "event_name": event_name, 
        "source_address": SOURCE_ADDRESS,
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds"),
        "data": to_data(message),
    }

def noisy_vec3(x: float, y: float, z: float, sigma: float) -> Vec3:
    #(x,y,z) with random noise on each axis
    return Vec3(
        x = x + random.gauss(0, sigma),
        y = y + random.gauss(0, sigma),
        z = z + random.gauss(0, sigma),
    )

async def fake_data_stream(delay: float = 0.1): 
    #one telemetry event every 0.1s (10 Hz), plus a system_status event every 10th tick (1 Hz)
    yield {"type": "status", "helios": "fake"}
    event_id = 0
    seq = 0
    battery_v = 12.6 #full battery, drains a little every loop
    loop = asyncio.get_running_loop()
    start = loop.time()

    while True:
        timestamp_ms = int((loop.time() - start) * 1000)  #since boot
        battery_v -= 0.001
        sway = 0.3 * math.sin(seq / 10) #rads, about 17 degrees each way
        gimbal = -0.2 * sway #radians, pushes back against the lean

        telemetry = TelemetryState(
            timestamp_ms=timestamp_ms,
            seq=seq,
            flight_state=FlightState.HOVER,
            nav=NavState(
                position=noisy_vec3(0.0, 0.0, 1.5, 0.02), #hovering 1.5 m up
                velocity=noisy_vec3(0.0, 0.0, 0.0, 0.05),
                attitude= Quaternion(w=math.cos(sway / 2), x=math.sin(sway / 2), y=0.0, z=0.0), 
                angular_rate=noisy_vec3(0.0, 0.0, 0.0, 0.01),
            ),
            imu=[
                ImuSample(
                    sensor_id=0,
                    dt_us=0,
                    accel=noisy_vec3(0.0, 0.0, -9.81, 0.02),
                    gyro=noisy_vec3(0.0, 0.0, 0.0, 0.1),
                )
            ],
            power=Power(
                battery_v=battery_v + random.gauss(0, 0.005),
                current_a=0.5 + random.gauss(0, 0.02),
            ),
            control=ControlOutput(thrust_cmd=20 + random.gauss(0, 0.2), gimbal_cmd=Vec2(x=gimbal, y=0.0)),
            actuators=[
                Actuator(id=0, commanded=gimbal, measured=gimbal + random.gauss(0, 0.002)),
                Actuator(id=1, commanded=0.0, measured=random.gauss(0, 0.002)),
            ],
            motors=[
                Motor(id=0, rpm=8000 + random.gauss(0, 50), voltage=12.4, current=5.0, temp_c=40.0),
                Motor(id=1, rpm=8000 + random.gauss(0, 50), voltage=12.4, current=5.0, temp_c=40.0),
            ]
            #guidance, uwb unset
        )
        event_id += 1
        yield make_event(event_id, "telemetry", telemetry)

        if seq % 10 == 0: #1 Hz
            status = SystemStatus(
                timestamp_ms=timestamp_ms,
                uptime_ms=timestamp_ms,
                flight_state=FlightState.HOVER,
                accel_ok=True,
                gyro_ok=True,
                radio_tx_count=seq,
                radio_rx_count=0,
                cmd_rx_count=0,
            )
            event_id += 1
            yield make_event(event_id, "system_status", status)

        seq += 1
        await asyncio.sleep(delay)

