import { useTelemetry, type Connection } from "./hooks/useTelemetry"
import { useNow } from "./hooks/useNow"
import { StatusBadge, type Status } from "./components/ui/StatusBadge"
import { Readout } from "./components/ui/Readout";
import { Panel } from "./components/ui/Panel";
import { VectorPanel } from "./components/sensors/VectorPanel";
import { MotorPanel } from "./components/sensors/MotorPanel";
import { AttitudeIndicator } from "./components/visualization/AttitudeIndicator";

//what the badge shows for each connection state
const connectionBadge: Record<Connection, { status: Status; label: string }> = {
    disconnected: { status: 'error', label: 'Disconnected' },
    'no-helios': { status: 'warning', label: 'No Helios' },
    connected: { status: 'ok', label: 'Connected' },
    fake: { status: 'warning', label: 'Fake data' }
}

//returns true false or no packet into badge color -> warning separate
const okStatus = (ok: boolean | undefined): Status => {
    if (ok === undefined) return 'nodata'
    return ok ? 'ok' : 'error'
}

//flight state badge color: red for e-stop, grey when theres no packet yet
const flightStatus = (state: string | undefined): Status => {
    if (state === undefined) return 'nodata'
    return state === 'ESTOP' ? 'error' : 'ok'
}

function App() {
    //getting the telemetry data
    const { connection, latestPackets, lastPacketAt } = useTelemetry()

    //seconds since the last packet, keeps counting when packets stop
    const now = useNow(500)
    const ageS = lastPacketAt === null ? null : Math.max(0, now - lastPacketAt) / 1000
    const stale = ageS !== null && ageS > 1

    const telemetry = latestPackets.telemetry?.data
    const system_status = latestPackets.system_status?.data //get status data

    return (
    <main className="min-h-screen p-4">
        <h1 className="text-2xl font-semibold">TVR Mission Control</h1>

        <StatusBadge {...connectionBadge[connection]} />
        <Panel title="Status">
            <div className="flex flex-wrap gap-2">
                <StatusBadge status={stale ? 'nodata' : flightStatus(telemetry?.flight_state)} label={telemetry?.flight_state ?? 'No data'} />
                <StatusBadge status={stale ? 'nodata' : okStatus(system_status?.accel_ok)} label="Accel" />
                <StatusBadge status={stale ? 'nodata' : okStatus(system_status?.gyro_ok)} label="Gyro" />
            </div>
            <Readout label="Last packet" value={ageS} unit="s ago" decimals={1} />
        </Panel>
        <Panel title="Power"> 
            <Readout label="Battery" value={telemetry?.battery_v ?? null} unit="V" stale={stale} />
            <Readout label="Current" value={telemetry?.current_a ?? null} unit="A" stale={stale} />
        </Panel>
        <div className="grid gap-x-4 md:grid-cols-2">
            <AttitudeIndicator tilt={telemetry?.tilt} up={telemetry?.up} stale={stale} />
            <VectorPanel title="Position" value={telemetry?.position} stale={stale} unit="m" />
            <VectorPanel title="Velocity" value={telemetry?.velocity} stale={stale} unit="m/s" />
            <VectorPanel title="Accel" value={telemetry?.accel} stale={stale} unit="m/s²" />
            <VectorPanel title="Gyro" value={telemetry?.gyro} stale={stale} unit="rad/s" />
            {/* one panel per motor, none if the packet has no motors */}
            {telemetry?.motors.map((motor) => (
                <MotorPanel key={motor.id} motor={motor} stale={stale} />
            ))}
        </div>
    </main>
  )
}

export default App
