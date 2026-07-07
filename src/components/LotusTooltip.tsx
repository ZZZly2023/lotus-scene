import type { LotusTooltipData } from '../scene/initLotusScene';

interface LotusTooltipProps {
  data: LotusTooltipData | null;
}

export function LotusTooltip({ data }: LotusTooltipProps) {
  if (!data) return null;

  return (
    <div
      className={`lotus-tooltip visible${data.type === 'pink' ? ' pink' : ''}`}
      style={{ left: data.x, top: data.y }}
    >
      <p className="tooltip-title">{data.name}</p>
      <p className="tooltip-desc">{data.desc}</p>
    </div>
  );
}
