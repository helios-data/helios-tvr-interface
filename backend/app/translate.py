#pick the fields the frontend shows out of a Helios packet
#check "is None", not "if power": a section where every value is 0 counts as false
from helios.generated.helios.tvr import SystemStatus, TelemetryState
import math

def xyz(v):
    if v is None:
        return None
    return {"x": v.x, "y": v.y, "z": v.z}

#x, y in radians -> degrees
def xy_degrees(v):
    if v is None:
        return None
    return {"x": math.degrees(v.x), "y": math.degrees(v.y)}

#quaternion -> degrees around each axis (x = roll, y = pitch, z = yaw)
def tilt(q):
    if q is None:
        return None
    roll = math.atan2(2 * (q.w * q.x + q.y * q.z), 1 - 2 * (q.x**2 + q.y**2))
    pitch = math.asin(max(-1.0, min(1.0, 2 * (q.w * q.y - q.z * q.x))))
    yaw = math.atan2(2 * (q.w * q.z + q.x * q.y), 1 - 2 * (q.y**2 + q.z**2))
    return {"x": math.degrees(roll), "y": math.degrees(pitch), "z": math.degrees(yaw)}

#which way the top points, (0, 0, 1) = straight up
def up(q):
    if q is None:
        return None
    return {
        "x": 2 * (q.x * q.z + q.w * q.y),
        "y": 2 * (q.y * q.z - q.w * q.x),
        "z": 1 - 2 * (q.x**2 + q.y**2),
    }

def translate(message: TelemetryState | SystemStatus) -> dict:
    if isinstance(message, TelemetryState):
        power = message.power
        nav = message.nav
        control = message.control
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
            "tilt": None if nav is None else tilt(nav.attitude), 
            "up": None if nav is None else up(nav.attitude), 
            "thrust_cmd": None if control is None else control.thrust_cmd,
            "gimbal_cmd": None if control is None else xy_degrees(control.gimbal_cmd),
            "actuators": [{"id": a.id, "commanded": a.commanded, "measured": a.measured } for a in message.actuators],
        }
    #otherwise its a SystemStatus
    return {
        "accel_ok": message.accel_ok,
        "gyro_ok": message.gyro_ok,
        "uptime_ms": message.uptime_ms,
        "radio_rx_count": message.radio_rx_count,
    }
