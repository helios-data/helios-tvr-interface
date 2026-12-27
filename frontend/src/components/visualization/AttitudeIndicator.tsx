import type { Vec3 } from "../../types/telemetry";
import { Readout } from "../ui/Readout";
import { Panel } from "../ui/Panel";

//3D drawing of how far the drone leans away from straight up
interface AttitudeIndicatorProps {
    tilt: Vec3 | null | undefined; //degrees around each axis
    up: Vec3 | null | undefined; //which way the top points, (0, 0, 1) = straight up
    stale: boolean; 
}

//3D point -> spot on the flat drawing (x goes down-left, y down-right, z up)
const project = (x: number, y: number, z: number) => ({
    x: 120 + (y - x) * 80,
    y: 130 + (x + y) * 45 - z * 100,
});
const origin = project(0, 0, 0);
const xEnd = project(1, 0, 0);
const yEnd = project(0, 1, 0);
const zEnd = project(0, 0, 1);

export const AttitudeIndicator = ({ tilt, up, stale }: AttitudeIndicatorProps) => {
    const tip = up ? project(up.x, up.y, up.z) : null; //top of the drone
    const ground = up ? project(up.x, up.y, 0) : null; //spot on the ground right below the top
    //degrees between the drone and straight up
    const lean = up ? Math.acos(Math.max(-1, Math.min(1, up.z))) * 180 / Math.PI : null;

    return (
        <Panel title="Tilt">
            <div className="flex flex-wrap items-center gap-6">
                <svg viewBox="0 0 240 200" className={`w-64 ${stale ? 'opacity-40' : ''}`}>
                    {/* the 3 axes */}
                    <line x1={origin.x} y1={origin.y} x2={xEnd.x} y2={xEnd.y} stroke="#bbb" strokeDasharray="4 3" />
                    <line x1={origin.x} y1={origin.y} x2={yEnd.x} y2={yEnd.y} stroke="#bbb" strokeDasharray="4 3" />
                    <line x1={origin.x} y1={origin.y} x2={zEnd.x} y2={zEnd.y} stroke="#bbb" strokeDasharray="4 3" />
                    <text x={xEnd.x - 14} y={xEnd.y} fontSize={12} fill="#666">X</text>
                    <text x={yEnd.x + 6} y={yEnd.y} fontSize={12} fill="#666">Y</text>
                    <text x={zEnd.x + 12} y={zEnd.y} fontSize={12} fill="#666">Z</text>

                    {/* grey line on the ground = which way it leans */}
                    {ground && <line x1={origin.x} y1={origin.y} x2={ground.x} y2={ground.y} stroke="#999" strokeWidth={2} />}

                    {/* the drone, the dot is its top */}
                    {tip && <line x1={origin.x} y1={origin.y} x2={tip.x} y2={tip.y} stroke="#2563eb" strokeWidth={5} strokeLinecap="round" />}
                    {tip && <circle cx={tip.x} cy={tip.y} r={5} fill="#2563eb" />}
                </svg>
                <div>
                    <Readout label="From vertical" value={lean} decimals={1} unit="°" stale={stale} />
                    <div className="grid grid-cols-3 gap-4">
                        <Readout label="Roll (X)" value={tilt?.x ?? null} decimals={1} unit="°" stale={stale} />
                        <Readout label="Pitch (Y)" value={tilt?.y ?? null} decimals={1} unit="°" stale={stale} />
                        <Readout label="Yaw (Z)" value={tilt?.z ?? null} decimals={1} unit="°" stale={stale} />
                    </div>
                </div>
            </div>
        </Panel>
    );
};
