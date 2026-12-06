import { Tag } from 'primereact/tag';
import type { Liquidity } from '../../types';

/** Cor por liquidez: diária (verde), com carência (amarelo), só no vencimento (azul). */
const SEVERITY: Record<Liquidity, 'success' | 'warning' | 'info'> = {
  DAILY: 'success',
  GRACE_PERIOD: 'warning',
  AT_MATURITY: 'info',
};

/** Texto curto (cabe em 375px); a data da carência fica nas linhas de detalhe. */
const LABEL: Record<Liquidity, string> = {
  DAILY: 'Liquidez diária',
  GRACE_PERIOD: 'Com carência',
  AT_MATURITY: 'No vencimento',
};

const ICON: Record<Liquidity, string> = {
  DAILY: 'pi pi-bolt',
  GRACE_PERIOD: 'pi pi-hourglass',
  AT_MATURITY: 'pi pi-lock',
};

/** Tag de liquidez do título (cartão da carteira e vínculo com metas). */
export function LiquidityTag({ liquidity }: { liquidity: Liquidity }) {
  return (
    <Tag value={LABEL[liquidity]} severity={SEVERITY[liquidity]} icon={ICON[liquidity]} rounded
      style={{ fontWeight: 600, fontSize: 11, whiteSpace: 'nowrap', padding: '2px 8px' }} />
  );
}
