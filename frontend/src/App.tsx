import { useTelemetry, type Connection } from "./hooks/useTelemetry"
import { StatusBadge, type Status } from "./components/ui/StatusBadge"
import { Readout } from "./components/ui/Readout";
import { Panel } from "./components/ui/Panel";
import { VectorPanel } from "./components/sensors/VectorPanel";

//what the badge shows for each connection state
const connectionBadge: Record<Connection, { status: Status; label: string }> = {
    disconnected: { status: 'error', label: 'Disconnected' },
    'no-helios': { status: 'warning', label: 'No Helios' },
    connected: { status: 'ok', label: 'Connected' },
}

function App() {
    //getting the telemetry data
    const { connection, latestPackets } = useTelemetry()

    const telemetry = latestPackets.telemetry?.data

    return (
    <main className="min-h-screen p-4">
        <h1 className="text-2xl font-semibold">TVR Mission Control</h1>

        <StatusBadge {...connectionBadge[connection]} />
        <Panel title="Power"> 
            <Readout label="Battery" value={telemetry?.battery_v ?? null} unit="V" />
            <Readout label="Current" value={telemetry?.current_a ?? null} unit="A" />
        </Panel>
        <VectorPanel title="Position" value={telemetry?.position} unit="m" />
        <VectorPanel title="Velocity" value={telemetry?.velocity} unit="m/s" />
        <VectorPanel title="Accel" value={telemetry?.accel} unit="m/s²" />
        <VectorPanel title="Gyro" value={telemetry?.gyro} unit="rad/s" />
        {/* temporary fake data dump */}
        <pre className="mt-4 text-xs">{JSON.stringify(latestPackets.telemetry?.data, null, 2)}</pre>
        <pre className="mt-4 text-xs">{JSON.stringify(latestPackets.system_status?.data, null, 2)}</pre>
    </main>
  )
}

export default App
