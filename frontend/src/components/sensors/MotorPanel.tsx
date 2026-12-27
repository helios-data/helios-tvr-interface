import type { MotorData } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//one panel for one motor, App makes one of these per motor in the list
interface MotorPanelProps {
    motor: MotorData;
    stale: boolean; //true = data is old, numbers fade
}

export const MotorPanel = ({ motor, stale }: MotorPanelProps) => {
    return (
        <Panel title={`Motor ${motor.id}`}>
            <div className="grid grid-cols-4 gap-4">
                <Readout label="Speed" value={motor.rpm} decimals={0} unit="rpm" stale={stale} />
                <Readout label="Voltage" value={motor.voltage} unit="V" stale={stale} />
                <Readout label="Current" value={motor.current} unit="A" stale={stale} />
                <Readout label="Temp" value={motor.temp} decimals={1} unit="°C" stale={stale} />
            </div>
        </Panel>
    );
};
