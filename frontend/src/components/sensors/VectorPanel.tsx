import type { Vec3 } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//one panel with x, y, z side by side
interface VectorPanelProps {
    title: string;
    unit: string;
    value: Vec3 | null | undefined; //undefined when theres no packet yet, null when the packet didnt include it
    stale: boolean; //true = data is old, numbers fade
}

export const VectorPanel = ({ title, unit, value, stale }: VectorPanelProps) => {
    return (
        <Panel title={title}>
            <div className="grid grid-cols-3 gap-4">
                <Readout label="X" value={value?.x ?? null} unit={unit} stale={stale} />
                <Readout label="Y" value={value?.y ?? null} unit={unit} stale={stale} />
                <Readout label="Z" value={value?.z ?? null} unit={unit} stale={stale} />
            </div>
        </Panel>
    );
};