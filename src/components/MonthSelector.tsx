import { Button } from 'primereact/button';
import { monthLabel, shiftMonth, currentMonth } from '../utils/format';

interface MonthSelectorProps {
  month: string;
  onChange: (month: string) => void;
}

export function MonthSelector({ month, onChange }: MonthSelectorProps) {
  const isCurrent = month === currentMonth();

  return (
    <div className="month-selector" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <Button
        icon="pi pi-chevron-left"
        text
        rounded
        aria-label="Mês anterior"
        onClick={() => onChange(shiftMonth(month, -1))}
      />
      <strong style={{ minWidth: 130, textAlign: 'center', textTransform: 'capitalize' }}>
        {monthLabel(month)}
      </strong>
      <Button
        icon="pi pi-chevron-right"
        text
        rounded
        aria-label="Próximo mês"
        onClick={() => onChange(shiftMonth(month, 1))}
      />
      {!isCurrent && (
        <Button
          label="Hoje"
          text
          size="small"
          onClick={() => onChange(currentMonth())}
        />
      )}
    </div>
  );
}
