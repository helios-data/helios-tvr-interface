import type { Vec2 } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//what the flight computer is asking for
interface ControlPanelProps {
    thrust: number | null | undefined;
    gimbal: Vec2 | null | undefined; //degrees
    stale: boolean; //true = data is old, numbers fade
}

export const ControlPanel = ({ thrust, gimbal, stale }: ControlPanelProps) => {
    return (
        <Panel title="Control">
            <div className="grid grid-cols-3 gap-4">
                <Readout label="Thrust" value={thrust ?? null} decimals={1} unit="N" stale={stale} />
                <Readout label="Gimbal X" value={gimbal?.x ?? null} decimals={1} unit="°" stale={stale} />
                <Readout label="Gimbal Y" value={gimbal?.y ?? null} decimals={1} unit="°" stale={stale} />
            </div>
        </Panel>
    );
};
