//connect to the backend WebSocket (/ws) and keeps the latest packet of each kind
import { useEffect, useState } from 'react';
import type {
    ServerMessage,
    SystemStatusEvent,
    TelemetryEvent,
} from '../types/telemetry'

const RECONNECT_DELAY_MS = 1000; //1s before reconnecting 

export type Connection = 
    'disconnected'    //websocket to backend is closed 
    | 'no-helios'       //backend is up but isnt connected to helios 
    | 'connected'       //backend up and connected to helios
    | 'fake';           //backend up and sending fake data, no helios

type Packet = TelemetryEvent | SystemStatusEvent;

//latest packet per event_name: { telemetry?: TelemetryEvent, system_status?: SystemStatusEvent }
//a new packet type only needs adding to Packet, no new state field or if
export type LatestPackets = { [P in Packet as P['event_name']]?: P };

export interface Telemetry {
    connection: Connection; //browser -> backend -> helios, in one value
    latestPackets: LatestPackets; //latest telemetry (10Hz) and system_status (1Hz) packet
    lastPacketAt: number | null; //Date.now() when the last telemetry packet arrived, "stale" checks
}

//state on start
const initialTelemetry: Telemetry = {
    connection: 'disconnected',
    latestPackets: {},
    lastPacketAt: null,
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

            //backend is reachable, helios unknown until the first status message
            socket.onopen = () => {
                setState((s) => ({...s, connection: 'no-helios'}));
            }

            //status message -> update the connection, packet -> store it under its event_name
            socket.onmessage = (event: MessageEvent<string>) => {
                const msg = JSON.parse(event.data) as ServerMessage;

                setState((s) => msg.type === 'status'
                    ? {...s, connection: msg.helios === 'disconnected' ? 'no-helios' : msg.helios}
                    : {...s, latestPackets: {...s.latestPackets, [msg.event_name]: msg}, lastPacketAt: msg.event_name === 'telemetry' ? Date.now() : s.lastPacketAt});
            };

            //if connection dropped (backend or network failed)
            socket.onclose = () => {
                if (stopped) return; //already closed by cleanup, not server
                setState((s) => ({...s, connection: 'disconnected'}));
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