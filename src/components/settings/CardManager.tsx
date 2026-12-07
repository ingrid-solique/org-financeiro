import { useCallback, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { confirmDialog } from 'primereact/confirmdialog';
import { CardFormDialog } from './CardFormDialog';
import { notify } from '../ToastHost';
import { createCard, deleteCard, listCards, updateCard } from '../../api/cards';
import { holdersApi } from '../../api/registries';
import type { CardValues, CreditCard, RegistryItem } from '../../types';

const SOFT = { color: 'var(--color-text-soft)' } as const;

function usage(count: number): string {
  if (!count) return 'Sem despesas';
  return count === 1 ? '1 despesa' : `${count} despesas`;
}

/** Cadastro de cartões: cada um tem fatura, fechamento e vencimento próprios. */
export function CardManager() {
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [holders, setHolders] = useState<RegistryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CreditCard | null>(null);
  const [formVisible, setFormVisible] = useState(false);

  const load = useCallback(async () => {
    try {
      const [cardList, holderList] = await Promise.all([listCards(), holdersApi.list()]);
      setCards(cardList);
      setHolders(holderList);
    } catch { /* interceptor */ } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function openForm(card: CreditCard | null) { setEditing(card); setFormVisible(true); }

  async function save(values: CardValues) {
    if (editing) await updateCard(editing.id, values); else await createCard(values);
    notify({ severity: 'success', summary: editing ? 'Cartão alterado' : 'Cartão criado', detail: values.name });
    await load();
  }

  function remove(card: CreditCard) {
    confirmDialog({
      header: 'Confirmar exclusão', icon: 'pi pi-exclamation-triangle', message: `Excluir o cartão "${card.name}"?`,
      acceptLabel: 'Excluir', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteCard(card.id);
          notify({ severity: 'info', summary: 'Cartão excluído', detail: card.name });
          await load();
        } catch { /* interceptor */ }
      },
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {loading ? <small style={SOFT}>Carregando…</small> : cards.length === 0 ? (
        <small style={SOFT}>Nenhum cartão. Cadastre o primeiro.</small>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {cards.map((card) => {
            const locked = card.defaultCard || card.inUse > 0;
            return (
              <div key={card.id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
                <i className="pi pi-credit-card" aria-hidden style={{ color: card.color, fontSize: 18, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{card.name}</span>
                    {card.defaultCard && <Tag value="Padrão" severity="info" style={{ fontSize: 11 }} />}
                  </div>
                  <div style={{ fontSize: 13 }}>
                    Fecha dia {card.closingDay} · vence dia {card.dueDay}
                    {card.holderName ? ` · ${card.holderName}` : ''}
                  </div>
                  <small style={SOFT}>{usage(card.inUse)}</small>
                </div>
                <Button icon="pi pi-pencil" text rounded aria-label={`Editar ${card.name}`} onClick={() => openForm(card)} />
                <Button icon="pi pi-trash" text rounded severity="danger" aria-label={`Excluir ${card.name}`}
                  disabled={locked} onClick={() => remove(card)}
                  tooltip={card.defaultCard ? 'O cartão padrão não pode ser excluído'
                    : card.inUse > 0 ? 'Cartão com despesas não pode ser excluído' : undefined}
                  tooltipOptions={{ showOnDisabled: true, position: 'left' }} />
              </div>
            );
          })}
        </div>
      )}
      <Button label="Novo cartão" icon="pi pi-plus" outlined style={{ alignSelf: 'flex-start' }}
        onClick={() => openForm(null)} />
      <CardFormDialog visible={formVisible} editing={editing} holders={holders}
        onHide={() => setFormVisible(false)} onSave={save} />
    </div>
  );
}
