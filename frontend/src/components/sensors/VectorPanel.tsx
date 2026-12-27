import type { Vec3 } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//define the props interface including ReactNode
interface VectorPanelProps {
    title: string;
    unit: string;
    value: Vec3 | null | undefined; //null when theres no packet, undefined when doesnt know packet
}

export const VectorPanel = ({ title, unit, value }: VectorPanelProps) => {
    return (
        <Panel title={title}>
            <div className="grid grid-cols-3 gap-4">
                <Readout label="X" value={value?.x ?? null} unit={unit} />
                <Readout label="Y" value={value?.y ?? null} unit={unit} />
                <Readout label="Z" value={value?.z ?? null} unit={unit} />
            </div>
        </Panel>
    );
};