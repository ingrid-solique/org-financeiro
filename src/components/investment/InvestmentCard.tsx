import { useRef } from 'react';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { Tag } from 'primereact/tag';
import type { MenuItem } from 'primereact/menuitem';
import { formatDate, money, percent, signedMoney, toIsoDate, yieldColor } from '../../utils/format';
import { TYPE_OPTIONS, describeRate, labelOf, liquidityText } from '../../utils/investments';
import type { Investment, Liquidity } from '../../types';

interface InvestmentCardProps {
  investment: Investment;
  onMove: (investment: Investment) => void;
  onEdit: (investment: Investment) => void;
  onDelete: (investment: Investment) => void;
}

/** Cor da tag de liquidez: diária (verde), com carência (amarelo), só no vencimento (azul). */
const LIQUIDITY_TAG: Record<Liquidity, 'success' | 'warning' | 'info'> = {
  DAILY: 'success',
  GRACE_PERIOD: 'warning',
  AT_MATURITY: 'info',
};

/** Texto curto da tag (cabe em 375px); a data da carência vai nas linhas de detalhe. */
const LIQUIDITY_LABEL: Record<Liquidity, string> = {
  DAILY: 'Liquidez diária',
  GRACE_PERIOD: 'Com carência',
  AT_MATURITY: 'No vencimento',
};

const LIQUIDITY_ICON: Record<Liquidity, string> = {
  DAILY: 'pi pi-bolt',
  GRACE_PERIOD: 'pi pi-hourglass',
  AT_MATURITY: 'pi pi-lock',
};

function detailLines(inv: Investment): string[] {
  const today = toIsoDate(new Date());
  const lines = [
    [labelOf(TYPE_OPTIONS, inv.type), inv.bankName].filter(Boolean).join(' · '),
    ...(inv.holderName ? [`Titular: ${inv.holderName}`] : []),
    describeRate(inv.indexer, inv.rate),
    `Aplicado em ${formatDate(inv.openedDate)}`,
    ...(inv.liquidity === 'GRACE_PERIOD' ? [liquidityText(inv.liquidity, inv.graceUntil)] : []),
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
      {/* linha do título: nome à esquerda; saldo e rendimento juntos à direita */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 12, rowGap: 2 }}>
        <div className="inv-name" style={{ fontWeight: 700, flex: '1 1 140px', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {inv.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>{money(inv.balance)}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: yieldColor(inv.yieldAmount) }}>
            {signedMoney(inv.yieldAmount)} ({percent(inv.yieldPercent)})
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <Tag value={LIQUIDITY_LABEL[inv.liquidity]} severity={LIQUIDITY_TAG[inv.liquidity]}
          icon={LIQUIDITY_ICON[inv.liquidity]} rounded
          style={{ fontWeight: 600, fontSize: 11, whiteSpace: 'nowrap', padding: '2px 8px' }} />
        <span style={{ fontSize: 12, color: 'var(--color-text-soft)', marginLeft: 'auto' }}>
          aportado {money(inv.totalDeposited)}
          {inv.totalRedeemed > 0 && ` · resgatado ${money(inv.totalRedeemed)}`}
        </span>
      </div>
      {/* detalhes em largura total: 1 coluna no celular, 2 quando há espaço */}
      <div className="investment-details">
        {detailLines(inv).map((line) => <span key={line}>{line}</span>)}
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
