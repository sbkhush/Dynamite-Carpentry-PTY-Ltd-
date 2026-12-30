import { useCallback, useId, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeAlt,
  afterAlt,
  beforeLabel = 'Before',
  afterLabel = 'After',
  initialPosition = 50,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(initialPosition);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const sliderId = useId();

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(pct * 10) / 10)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative aspect-[16/9] w-full overflow-hidden bg-[#0D0D0D] select-none touch-none cursor-ew-resize border border-[#E2E0D9]"
      >
        {/* Base (After) image */}
        <img
          src={afterImage}
          alt={afterAlt}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          draggable={false}
        />

        {/* Clipped (Before) image */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImage}
            alt={beforeAlt}
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>

        {/* Corner labels */}
        <span className="absolute top-3 left-3 bg-[#0D0D0D]/85 text-white px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider pointer-events-none">
          {beforeLabel}
        </span>
        <span className="absolute top-3 right-3 bg-[#C2410C]/95 text-white px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider pointer-events-none">
          {afterLabel}
        </span>

        {/* Divider line & handle */}
        <div
          className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
          style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-[#0D0D0D] border-2 border-white text-white flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Accessible range input for keyboard navigation */}
      <div className="flex items-center gap-3 text-xs text-neutral-600">
        <label htmlFor={sliderId} className="font-mono uppercase tracking-wider whitespace-nowrap">
          Compare
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Adjust before and after comparison slider"
          className="w-full accent-[#C2410C] cursor-pointer"
        />
        <span className="font-mono tabular-nums w-10 text-right">{Math.round(position)}%</span>
      </div>
    </div>
  );
}
