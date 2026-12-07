import { Dropdown } from 'primereact/dropdown';
import type { CreditCard } from '../types';

interface CardFieldProps {
  id: string;
  cards: CreditCard[];
  value: number | null;
  onChange: (cardId: number) => void;
}

function cardTemplate(card: CreditCard | null) {
  if (!card) return <span>Selecione</span>;
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
      <span style={{ width: 10, height: 10, borderRadius: '50%', background: card.color, flexShrink: 0 }} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {card.name}{card.holderName ? ` · ${card.holderName}` : ''}
      </span>
    </span>
  );
}

/** Escolha do cartão de crédito (fatura em que a compra ou a fixa entra). */
export function CardField({ id, cards, value, onChange }: CardFieldProps) {
  return (
    <div>
      <label htmlFor={id}>Cartão</label>
      <Dropdown inputId={id} value={value} options={cards} optionLabel="name" optionValue="id"
        itemTemplate={cardTemplate} valueTemplate={(c: CreditCard | null) => cardTemplate(c)}
        style={{ marginTop: 4, width: '100%' }} onChange={(e) => e.value && onChange(e.value as number)} />
    </div>
  );
}
