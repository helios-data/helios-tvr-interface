//ts types for messages the backend sends over /ws

// --- what the backend wraps around each message (make_event in fake.py) ---
interface EventBase {
    type: 'event';
    id: number;
    source_address: string;
    timestamp: string; //ISO time, e.g. "2026-11-22T20:15:03.120+00:00"
}

export interface Vec2 { x: number; y: number }

export interface Vec3 { x: number; y: number; z: number }

export interface ActuatorData {
    id: number;
    commanded: number | null; //what it was told to do
    measured: number | null; //what it did, null if it has no feedback
}

export interface MotorData {
    id: number;
    rpm: number | null;
    voltage: number | null;
    current: number | null;
    temp: number | null;
}

export interface TelemetryData {
    flight_state: string; 
    seq: number;
    battery_v: number | null;
    current_a: number | null;
    position: Vec3 | null;
    velocity: Vec3 | null;
    accel: Vec3 | null;
    gyro: Vec3 | null;
    motors: MotorData[];
    tilt: Vec3 | null; //degrees around x, y, z
    up: Vec3 | null; //which way the top points, (0, 0, 1) = straight up
    thrust_cmd: number | null;
    gimbal_cmd: Vec2 | null; //degrees
    actuators: ActuatorData[];
}

export interface SystemStatusData {
    accel_ok: boolean; 
    gyro_ok: boolean; 
    uptime_ms: number; 
    radio_rx_count: number;
}

export interface TelemetryEvent extends EventBase {
    event_name: 'telemetry';
    data: TelemetryData;
}

export interface SystemStatusEvent extends EventBase {
    event_name: 'system_status';
    data: SystemStatusData;
}

//the backend's own connection status, not the drone's SystemStatus
export interface ConnectionStatus {
    type: 'status';
    helios: 'connected' | 'disconnected' | 'fake';
}

//everything that can arrive on /ws
export type ServerMessage = TelemetryEvent | SystemStatusEvent | ConnectionStatus;
