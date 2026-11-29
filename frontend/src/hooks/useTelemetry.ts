//connect to the backend WebSocket (/ws) and keeps the latest message of each kind 
import { useEffect, useState } from 'react';
import type {
    ConnectionStatus, 
    ServerMessage,
    SystemStatusEvent,
    TelemetryEvent,
} from '../types/telemetry'

const RECONNECT_DELAY_MS = 1000; //1s before reconnecting 

export interface Telemetry {
    connected: boolean; //is websocket to backend open 
    helios: ConnectionStatus['helios'] | null; //backend status
    telemetry: TelemetryEvent | null; //latest telemetrystate (10Hz)
    systemStatus: SystemStatusEvent | null; //latest systemstus (1Hz)
    lastMessageAt: number | null; //Date.now() when last message arrived, "stale" checks
}

//state on start
const initialTelemetry: Telemetry = { 
    connected: false,
    helios: null,
    telemetry: null,
    systemStatus: null,
    lastMessageAt: null,
}

export function useTelemetry(): Telemetry {
    const [state, setState] = useState<Telemetry>(initialTelemetry);

    useEffect(() => {
        let socket: WebSocket | null = null; 
        let reconnectTimer: number | undefined; 
        let stopped = false; 

        const connect = () => {
            const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
            socket =  new WebSocket(`${protocol}://${location.host}/ws`); //Vite proxies /ws to the backend

            socket.onopen = () => { 
                setState((s) => ({...s, connected:true}));
            }

            socket.onmessage = (event: MessageEvent<string>) => {
                const msg = JSON.parse(event.data) as ServerMessage; 
                const now = Date.now(); 

                setState((s) => {
                    if (msg.type === 'status') {
                        return {...s, helios: msg.helios, lastMessageAt: now};
                    }
                    if (msg.event_name === 'telemetry') {
                        return {...s, telemetry: msg, lastMessageAt: now};
                    }
                    if (msg.event_name === 'system_status') {
                        return {...s, systemStatus: msg, lastMessageAt: now};
                    }
                    return s; //unknown message, keep the state as it is
                })

            };
            
            //if connection dropped (backend or network failed)
            socket.onclose = () => {
                if (stopped) return; //calready closed by cleanup, not server
                setState((s) => ({...s, connected: false, helios: null}));
                reconnectTimer = window.setTimeout(connect, RECONNECT_DELAY_MS);
            };
            
        }

        connect();

        //close + clean up; shutting itself down 
        return () => {
            stopped = true; 
            window.clearTimeout(reconnectTimer); 
            socket?.close();
        };

    }, []); 

    return state;
}