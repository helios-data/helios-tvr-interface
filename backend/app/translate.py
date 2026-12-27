#pick the fields the frontend shows out of a Helios packet
#check "is None", not "if power": a section where every value is 0 counts as false
from helios.generated.helios.tvr import SystemStatus, TelemetryState

def xyz(v):
    if v is None:
        return None
    return {"x": v.x, "y": v.y, "z": v.z}

def translate(message: TelemetryState | SystemStatus) -> dict:
    if isinstance(message, TelemetryState):
        power = message.power
        nav = message.nav
        sample = message.imu[-1] if message.imu else None #newest imu sample
        return {
            "flight_state": message.flight_state.name,
            "seq": message.seq,
            "battery_v": None if power is None else power.battery_v,
            "current_a": None if power is None else power.current_a,
            "position": None if nav is None else xyz(nav.position),
            "velocity": None if nav is None else xyz(nav.velocity),
            "accel": None if sample is None else xyz(sample.accel),
            "gyro": None if sample is None else xyz(sample.gyro),
            "motors": [{"id": m.id, "rpm": m.rpm, "voltage": m.voltage, "current": m.current, "temp": m.temp_c } for m in message.motors],
        }
    #otherwise its a SystemStatus
    return {
        "accel_ok": message.accel_ok,
        "gyro_ok": message.gyro_ok,
        "uptime_ms": message.uptime_ms,
        "radio_rx_count": message.radio_rx_count,
    }
