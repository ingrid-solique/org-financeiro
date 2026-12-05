import { formatDate } from './format';
import type { Indexer, Investment, InvestmentType, Liquidity, MovementType } from '../types';

export const TYPE_OPTIONS: { label: string; value: InvestmentType }[] = [
  { label: 'CDB', value: 'CDB' },
  { label: 'LCI', value: 'LCI' },
  { label: 'LCA', value: 'LCA' },
  { label: 'Tesouro Selic', value: 'TESOURO_SELIC' },
  { label: 'Tesouro IPCA+', value: 'TESOURO_IPCA' },
  { label: 'Tesouro Prefixado', value: 'TESOURO_PREFIXADO' },
  { label: 'Debênture', value: 'DEBENTURE' },
  { label: 'Poupança', value: 'POUPANCA' },
  { label: 'Outro', value: 'OUTRO' },
];

export const LIQUIDITY_OPTIONS: { label: string; value: Liquidity }[] = [
  { label: 'Diária', value: 'DAILY' },
  { label: 'No vencimento', value: 'AT_MATURITY' },
  { label: 'Com carência até uma data', value: 'GRACE_PERIOD' },
];

export const INDEXER_OPTIONS: { label: string; value: Indexer }[] = [
  { label: 'Pós-fixado · % do CDI', value: 'CDI_PERCENT' },
  { label: 'Pós-fixado · Selic + taxa', value: 'SELIC_PLUS' },
  { label: 'Híbrido · IPCA + taxa', value: 'IPCA_PLUS' },
  { label: 'Prefixado · taxa ao ano', value: 'PREFIXED' },
  { label: 'Outro', value: 'OTHER' },
];

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  INITIAL_DEPOSIT: 'Aporte inicial',
  DEPOSIT: 'Novo aporte',
  PARTIAL_REDEMPTION: 'Resgate parcial',
  FULL_REDEMPTION: 'Resgate total',
  BALANCE_UPDATE: 'Atualização de saldo',
};

/** Tipos que o usuário lança depois do cadastro (o aporte inicial nasce com o título). */
export const MOVEMENT_OPTIONS = (['BALANCE_UPDATE', 'DEPOSIT', 'PARTIAL_REDEMPTION', 'FULL_REDEMPTION'] as const)
  .map((value) => ({ label: MOVEMENT_LABELS[value], value }));

export const MOVEMENT_AMOUNT_LABEL: Record<MovementType, string> = {
  INITIAL_DEPOSIT: 'Valor do aporte (R$)',
  DEPOSIT: 'Valor do aporte (R$)',
  PARTIAL_REDEMPTION: 'Valor resgatado (R$)',
  FULL_REDEMPTION: 'Valor recebido no resgate (R$)',
  BALANCE_UPDATE: 'Saldo atual do título (R$)',
};

export function labelOf<T extends string>(options: { label: string; value: T }[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

/** "Liquidez diária", "Liquidez no vencimento", "Carência até 01/04/2099" */
export function liquidityText(liquidity: Liquidity, graceUntil: string | null): string {
  if (liquidity === 'DAILY') return 'Liquidez diária';
  if (liquidity === 'AT_MATURITY') return 'Liquidez no vencimento';
  return graceUntil ? `Carência até ${formatDate(graceUntil)}` : 'Com carência';
}

const rateFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

/** Sufixo do campo de taxa: 110 "% do CDI" ou 12,5 "% a.a." */
export function rateSuffix(indexer: Indexer): string {
  return indexer === 'CDI_PERCENT' ? ' % do CDI' : ' % a.a.';
}

/** "110% do CDI", "IPCA + 6,35% a.a.", "12,5% a.a.", "Selic + 0,1% a.a." */
export function describeRate(indexer: Indexer, rate: number | null): string {
  if (indexer === 'OTHER' || rate === null) return 'Taxa não informada';
  const value = rateFormat.format(rate);
  switch (indexer) {
    case 'CDI_PERCENT': return `${value}% do CDI`;
    case 'IPCA_PLUS': return `IPCA + ${value}% a.a.`;
    case 'SELIC_PLUS': return `Selic + ${value}% a.a.`;
    default: return `${value}% a.a.`;
  }
}

/** Prévia de como ficam saldo e rendimento depois de um novo evento (o servidor é quem confirma). */
export function previewAfter(inv: Investment, type: MovementType, amount: number) {
  let { balance, totalDeposited: deposited, totalRedeemed: redeemed } = inv;
  if (type === 'DEPOSIT') { balance += amount; deposited += amount; }
  if (type === 'PARTIAL_REDEMPTION') { balance -= amount; redeemed += amount; }
  if (type === 'FULL_REDEMPTION') { balance = 0; redeemed += amount; }
  if (type === 'BALANCE_UPDATE') { balance = amount; }
  const yieldAmount = balance + redeemed - deposited;
  return { balance, yieldAmount, yieldPercent: deposited === 0 ? 0 : (yieldAmount * 100) / deposited };
}
