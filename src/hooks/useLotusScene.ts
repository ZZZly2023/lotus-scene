import { useEffect, useRef, useState } from 'react';
import {
  initLotusScene,
  type LotusTooltipData,
} from '../scene/initLotusScene';

export function useLotusScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [infoText, setInfoText] = useState('✦ 加载模型... ✦');
  const [tooltip, setTooltip] = useState<LotusTooltipData | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cleanup = initLotusScene(container, {
      onLoadStatus: setInfoText,
      onTooltip: setTooltip,
    });

    return cleanup;
  }, []);

  return { containerRef, infoText, tooltip };
}
