import { useTelemetry } from "./hooks/useTelemetry"
import { StatusBadge } from "./components/ui/StatusBadge"

function App() {
    //getting the telemetry data
    const { connected, telemetry, systemStatus } = useTelemetry()

  return (
    <main className="min-h-screen p-4">
        <h1 className="text-2xl font-semibold">TVR Mission Control</h1>

        <StatusBadge
            status={connected ? 'ok':'error'}
            label={connected ? 'Connected':'Disconnected'}
        />
        {/* temporary fake data dump */}
        <pre className="mt-4 text-xs">{JSON.stringify(telemetry?.data, null, 2)}</pre>
        <pre className="mt-4 text-xs">{JSON.stringify(systemStatus?.data, null, 2)}</pre>
    </main>
  )
}

export default App
