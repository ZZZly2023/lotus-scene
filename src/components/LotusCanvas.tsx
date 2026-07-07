import { useLotusScene } from '../hooks/useLotusScene';
import { InfoOverlay } from './InfoOverlay';
import { LotusTooltip } from './LotusTooltip';

export function LotusCanvas() {
  const { containerRef, infoText, tooltip } = useLotusScene();

  return (
    <>
      <div ref={containerRef} className="lotus-canvas" />
      <InfoOverlay text={infoText} />
      <LotusTooltip data={tooltip} />
    </>
  );
}
