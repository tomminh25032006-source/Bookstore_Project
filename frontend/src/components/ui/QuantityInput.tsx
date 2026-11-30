interface QuantityInputProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

export function QuantityInput({ value, min = 1, max, onChange }: QuantityInputProps) {
  const clamp = (v: number) => Math.max(min, Math.min(max, Number.isFinite(v) ? Math.trunc(v) : min));
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="Giảm">
        −
      </button>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        aria-label="Số lượng"
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
      />
      <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Tăng">
        +
      </button>
    </div>
  );
}
