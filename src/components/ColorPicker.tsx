export const CATEGORY_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#64748b',
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

/** Paleta fixa de cores de categoria (bolinhas de 32px, com espaço para o toque). */
export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div role="radiogroup" aria-label="Cor" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {CATEGORY_COLORS.map((c) => {
        const selected = value.toLowerCase() === c;
        return (
          <button key={c} type="button" role="radio" aria-checked={selected} aria-label={`Cor ${c}`}
            onClick={() => onChange(c)}
            style={{
              width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer', padding: 0,
              border: selected ? '3px solid var(--color-text)' : '2px solid transparent',
              outline: selected ? `2px solid ${c}` : 'none', outlineOffset: 2,
            }} />
        );
      })}
    </div>
  );
}
