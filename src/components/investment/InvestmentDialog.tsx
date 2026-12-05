import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { HolderBankFields } from './HolderBankFields';
import type { RegistryTab } from './RegistryDialog';
import { fromIsoDate, toIsoDate } from '../../utils/format';
import { INDEXER_OPTIONS, LIQUIDITY_OPTIONS, TYPE_OPTIONS, rateSuffix } from '../../utils/investments';
import type {
  CreateInvestmentValues, Indexer, Investment, InvestmentTermsValues, InvestmentType, Liquidity,
} from '../../types';

interface InvestmentDialogProps {
  visible: boolean;
  /** null = novo título (com aporte inicial); preenchido = edição só das condições. */
  editing: Investment | null;
  onHide: () => void;
  onSave: (values: CreateInvestmentValues | InvestmentTermsValues) => Promise<void>;
  /** Muda quando titulares/bancos são alterados, para recarregar os dropdowns. */
  reloadKey: number;
  onManage: (tab: RegistryTab) => void;
}

const FIELD = { marginTop: 4 } as const;
const COLUMN = { display: 'flex', flexDirection: 'column', gap: 16 } as const;

export function InvestmentDialog({ visible, editing, onHide, onSave, reloadKey, onManage }: InvestmentDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<InvestmentType>('CDB');
  const [holderId, setHolderId] = useState<number | null>(null);
  const [bankId, setBankId] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [openedDate, setOpenedDate] = useState(new Date());
  const [maturity, setMaturity] = useState<Date | null>(null);
  const [liquidity, setLiquidity] = useState<Liquidity>('DAILY');
  const [graceUntil, setGraceUntil] = useState<Date | null>(null);
  const [indexer, setIndexer] = useState<Indexer>('CDI_PERCENT');
  const [rate, setRate] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(editing?.name ?? '');
    setType(editing?.type ?? 'CDB');
    setHolderId(editing?.holderId ?? null);
    setBankId(editing?.bankId ?? null);
    setAmount(null);
    setOpenedDate(editing ? fromIsoDate(editing.openedDate) : new Date());
    setMaturity(editing?.maturityDate ? fromIsoDate(editing.maturityDate) : null);
    setLiquidity(editing?.liquidity ?? 'DAILY');
    setGraceUntil(editing?.graceUntil ? fromIsoDate(editing.graceUntil) : null);
    setIndexer(editing?.indexer ?? 'CDI_PERCENT');
    setRate(editing?.rate ?? null);
  }, [visible, editing]);

  const needsRate = indexer !== 'OTHER';
  const needsMaturity = liquidity === 'AT_MATURITY' && !maturity;
  const needsGrace = liquidity === 'GRACE_PERIOD' && !graceUntil;
  const canSubmit = !!name.trim() && (!!editing || !!amount) && (!needsRate || rate !== null)
    && !needsMaturity && !needsGrace;

  async function submit() {
    if (!canSubmit) return;
    setSaving(true);
    const terms: InvestmentTermsValues = {
      name: name.trim(), type, holderId, bankId,
      maturityDate: maturity ? toIsoDate(maturity) : null, liquidity,
      graceUntil: liquidity === 'GRACE_PERIOD' && graceUntil ? toIsoDate(graceUntil) : null,
      indexer, rate: needsRate ? rate : null,
    };
    try {
      await onSave(editing ? terms : { ...terms, initialAmount: amount!, initialDate: toIsoDate(openedDate) });
      onHide();
    } catch {
      /* o interceptor já mostrou o erro; mantém o formulário aberto */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header={editing ? 'Editar título' : 'Novo título'} visible={visible} onHide={onHide}
      style={{ width: 'min(500px, 96vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Salvar" loading={saving} disabled={!canSubmit} onClick={submit} />
      </>}>
      <div className="p-fluid" style={COLUMN}>
        <div>
          <label htmlFor="inv-name">Nome</label>
          <InputText id="inv-name" value={name} placeholder="Ex: CDB Banco X 2027" style={FIELD}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="inv-type">Tipo</label>
          <Dropdown inputId="inv-type" value={type} options={TYPE_OPTIONS} style={FIELD}
            onChange={(e) => setType(e.value as InvestmentType)} />
        </div>
        <HolderBankFields enabled={visible} reloadKey={reloadKey} holderId={holderId} bankId={bankId}
          onHolder={setHolderId} onBank={setBankId} onManage={onManage} />
        {!editing && (
          <>
            <div>
              <label htmlFor="inv-amount">Aporte inicial (R$)</label>
              <InputNumber id="inv-amount" value={amount} mode="currency" currency="BRL" locale="pt-BR" min={0.01}
                style={FIELD} onValueChange={(e) => setAmount(e.value as number | null)} />
            </div>
            <div>
              <label htmlFor="inv-date">Data da aplicação</label>
              <Calendar id="inv-date" value={openedDate} dateFormat="dd/mm/yy" showIcon style={FIELD} maxDate={new Date()}
                onChange={(e) => e.value instanceof Date && setOpenedDate(e.value)} />
            </div>
          </>
        )}
        <div>
          <label htmlFor="inv-indexer">Rendimento</label>
          <Dropdown inputId="inv-indexer" value={indexer} options={INDEXER_OPTIONS} style={FIELD}
            onChange={(e) => setIndexer(e.value as Indexer)} />
        </div>
        {needsRate && (
          <div>
            <label htmlFor="inv-rate">Taxa contratada</label>
            <InputNumber id="inv-rate" value={rate} suffix={rateSuffix(indexer)} min={0} max={9999}
              minFractionDigits={0} maxFractionDigits={4} locale="pt-BR" style={FIELD}
              onValueChange={(e) => setRate(e.value as number | null)} />
          </div>
        )}
        <div>
          <label htmlFor="inv-liquidity">Liquidez</label>
          <Dropdown inputId="inv-liquidity" value={liquidity} options={LIQUIDITY_OPTIONS} style={FIELD}
            onChange={(e) => setLiquidity(e.value as Liquidity)} />
        </div>
        {liquidity === 'GRACE_PERIOD' && (
          <div>
            <label htmlFor="inv-grace">Carência até</label>
            <Calendar id="inv-grace" value={graceUntil} dateFormat="dd/mm/yy" showIcon style={FIELD}
              minDate={openedDate} maxDate={maturity ?? undefined}
              onChange={(e) => setGraceUntil(e.value instanceof Date ? e.value : null)} />
          </div>
        )}
        <div>
          <label htmlFor="inv-maturity">Vencimento{liquidity === 'AT_MATURITY' ? '' : ' (opcional)'}</label>
          <div style={{ display: 'flex', gap: 6, ...FIELD }}>
            <Calendar id="inv-maturity" value={maturity} dateFormat="dd/mm/yy" showIcon minDate={openedDate}
              placeholder="Sem vencimento" onChange={(e) => setMaturity(e.value instanceof Date ? e.value : null)} />
            {maturity && <Button icon="pi pi-times" text rounded aria-label="Remover vencimento" onClick={() => setMaturity(null)} />}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
