import type { ActuatorData } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//one row per actuator: what it was told to do vs what it did
interface ActuatorPanelProps {
    actuators: ActuatorData[];
    stale: boolean; //true = data is old, numbers fade
}

//how far off it is, unknown if either value is missing
const difference = (a: ActuatorData): number | null =>
    a.commanded === null || a.measured === null ? null : a.measured - a.commanded;

export const ActuatorPanel = ({ actuators, stale }: ActuatorPanelProps) => {
    return (
        <Panel title="Actuators">
            {actuators.length === 0 && <p className="text-sm text-[#666]">No data</p>}
            {/* no unit yet: radians or metres, depends on the actuator type */}
            {actuators.map((a) => (
                <div key={a.id} className="grid grid-cols-3 gap-4">
                    <Readout label={`#${a.id} Told`} value={a.commanded} decimals={3} stale={stale} />
                    <Readout label={`#${a.id} Did`} value={a.measured} decimals={3} stale={stale} />
                    <Readout label={`#${a.id} Off by`} value={difference(a)} decimals={3} stale={stale} />
                </div>
            ))}
        </Panel>
    );
};
