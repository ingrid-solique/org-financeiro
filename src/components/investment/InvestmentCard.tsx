import { useRef } from 'react';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import type { MenuItem } from 'primereact/menuitem';
import { formatDate, money, percent, signedMoney, toIsoDate, yieldColor } from '../../utils/format';
import { TYPE_OPTIONS, describeRate, labelOf, liquidityText } from '../../utils/investments';
import type { Investment } from '../../types';

interface InvestmentCardProps {
  investment: Investment;
  onMove: (investment: Investment) => void;
  onEdit: (investment: Investment) => void;
  onDelete: (investment: Investment) => void;
}

function detailLines(inv: Investment): string[] {
  const today = toIsoDate(new Date());
  const lines = [
    [labelOf(TYPE_OPTIONS, inv.type), inv.bankName].filter(Boolean).join(' · '),
    ...(inv.holderName ? [`Titular: ${inv.holderName}`] : []),
    describeRate(inv.indexer, inv.rate),
    liquidityText(inv.liquidity, inv.graceUntil),
    inv.closed && inv.closedDate ? `Encerrado em ${formatDate(inv.closedDate)}`
      : inv.maturityDate ? `Vence ${formatDate(inv.maturityDate)}` : 'Sem vencimento',
  ];
  if (!inv.closed && inv.availableFrom && inv.availableFrom > today) {
    lines.push(`Disponível em ${formatDate(inv.availableFrom)}`);
  }
  return lines;
}

export function InvestmentCard({ investment: inv, onMove, onEdit, onDelete }: InvestmentCardProps) {
  const menu = useRef<Menu>(null);
  const items: MenuItem[] = [
    { label: 'Editar título', icon: 'pi pi-pencil', command: () => onEdit(inv) },
    { label: 'Excluir', icon: 'pi pi-trash', command: () => onDelete(inv) },
  ];

  return (
    <div className="card" style={{ opacity: inv.closed ? 0.75 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inv.name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-soft)', marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {detailLines(inv).map((line) => <span key={line}>{line}</span>)}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{money(inv.balance)}</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: yieldColor(inv.yieldAmount) }}>
            {signedMoney(inv.yieldAmount)} ({percent(inv.yieldPercent)})
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-soft)' }}>aportado {money(inv.totalDeposited)}</div>
          {inv.totalRedeemed > 0 && (
            <div style={{ fontSize: 12, color: 'var(--color-text-soft)' }}>resgatado {money(inv.totalRedeemed)}</div>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <small style={{ color: 'var(--color-text-soft)' }}>
          {inv.lastBalanceUpdate ? `Saldo de ${formatDate(inv.lastBalanceUpdate)}` : 'Sem atualização de saldo'}
        </small>
        <div style={{ display: 'flex', gap: 6 }}>
          <Button label={inv.closed ? 'Extrato' : 'Movimentar'} icon={inv.closed ? 'pi pi-list' : 'pi pi-arrow-right-arrow-left'}
            size="small" outlined style={{ whiteSpace: 'nowrap' }} onClick={() => onMove(inv)} />
          <Button icon="pi pi-ellipsis-v" text rounded aria-label={`Mais ações de ${inv.name}`}
            onClick={(e) => menu.current?.toggle(e)} aria-haspopup />
          <Menu model={items} popup ref={menu} />
        </div>
      </div>
    </div>
  );
}
