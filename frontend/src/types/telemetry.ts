//ts types for messages the backend sends over /ws

// --- what the backend wraps around each message (make_event in fake.py) ---
interface EventBase {
    type: 'event';
    id: number;
    source_address: string;
    timestamp: string; //ISO time, e.g. "2026-11-22T20:15:03.120+00:00"
}

export interface TelemetryEvent extends EventBase {
    event_name: 'telemetry';
    data: unknown;
}

export interface SystemStatusEvent extends EventBase {
    event_name: 'system_status';
    data: unknown;
}

//the backend's own connection status, not the drone's SystemStatus
export interface ConnectionStatus {
    type: 'status';
    helios: 'connected' | 'disconnected';
}

//everything that can arrive on /ws
export type ServerMessage = TelemetryEvent | SystemStatusEvent | ConnectionStatus;
