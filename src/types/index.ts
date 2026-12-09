/** Forma de pagamento. Só o cartão entra na fatura; as demais vencem numa data própria. */
export type PaymentMethod = 'CASH' | 'PIX' | 'CREDIT_CARD' | 'STORE_CREDIT';

export interface Category {
  id: number;
  name: string;
  color: string;
  /** O que entra na categoria (opcional). */
  description?: string | null;
  /** Quantas despesas (compras + fixas) usam a categoria. */
  inUse?: number;
}

export interface FixedExpenseDefinition {
  id: number;
  description: string;
  amount: number;
  dueDay: number;
  categoryId: number | null;
  categoryName: string | null;
  active: boolean;
  /** Primeiro mês com ocorrência ('YYYY-MM'). */
  startMonth: string;
  /** Último mês com ocorrência; null = sem fim. */
  endMonth: string | null;
  paymentMethod: PaymentMethod;
  cardId: number | null;
}

/** Exclusão de despesa fixa: só a ocorrência, dela em diante (mantém histórico) ou tudo. */
export type FixedDeleteScope = 'OCCURRENCE' | 'FOLLOWING' | 'ALL';

export interface FixedExpenseInstance {
  id: number;
  fixedExpenseId: number;
  description: string;
  categoryName: string | null;
  amount: number;
  dueDate: string;
  paid: boolean;
  paidDate: string | null;
  paymentMethod?: PaymentMethod;
  /** Mês da ocorrência ('YYYY-MM'). */
  month?: string;
  /** Fatura em que cai, quando a fixa é no cartão. */
  invoiceMonth?: string | null;
}

export interface CreateFixedExpensePayload {
  description: string;
  amount: number;
  dueDay: number;
  categoryId: number | null;
  paymentMethod?: PaymentMethod;
  cardId?: number | null;
}

// ---- Variable Expenses (compras de cartão) ----

export type ExpenseSource = 'MANUAL' | 'NUBANK';

export interface VariableExpense {
  id: number;
  date: string;
  description: string;
  amount: number;
  categoryId: number | null;
  categoryName: string | null;
  categoryColor: string | null;
  source: ExpenseSource;
  installmentInfo: string | null;
  competenceMonth: string;
  paymentMonth: string;
  notes: string | null;
  paid: boolean;
  paidDate: string | null;
  paymentMethod: PaymentMethod;
  /** Vencimento fora do cartão; null no cartão. */
  dueDate: string | null;
  /** Cartão da compra (só no cartão). */
  cardId: number | null;
}

export interface CreateVariableExpensePayload {
  date: string;
  description: string;
  amount: number;
  categoryId: number | null;
  installmentInfo: string | null;
  /** Cartão: mês da fatura (vazio = regra de fechamento). */
  paymentMonth: string | null;
  notes: string | null;
  paymentMethod?: PaymentMethod;
  dueDate?: string | null;
  /** Cartão (só no cartão); vazio = padrão. */
  cardId?: number | null;
}

// ---- Settings ----

export interface Settings {
  invoiceClosingDay: number;
  invoiceDueDay: number;
}

// ---- Cadastro unificado ----

export type ExpenseType = 'UNIQUE' | 'FIXED' | 'INSTALLMENT';

export interface CreateExpensePayload {
  type: ExpenseType;
  description: string;
  amount: number;
  date: string;
  categoryId: number | null;
  notes: string | null;
  dueDay: number | null;
  installments: number | null;
  equalInstallments: boolean;
  installmentValues: number[] | null;
  paymentMonth: string | null;
  paymentMethod: PaymentMethod;
  /** Crediário: vencimento da 1ª parcela. */
  firstDueDate: string | null;
  /** Única fora do cartão já paga. */
  paid: boolean;
  /** Cartão (compra ou fixa no cartão); vazio = padrão. */
  cardId: number | null;
}

// ---- Lista unificada do mês ----

export type ExpenseItemKind = 'FIXED' | 'PURCHASE' | 'CARD_INVOICE';
export type ExpenseItemStatus = 'OVERDUE' | 'UPCOMING' | 'PAID';

export interface ExpenseListItem {
  kind: ExpenseItemKind;
  key: string;
  id: number | null;
  fixedExpenseId: number | null;
  description: string;
  categoryName: string | null;
  amount: number;
  pendingAmount: number;
  dueDate: string;
  paid: boolean;
  paidDate: string | null;
  status: ExpenseItemStatus;
  purchaseCount: number | null;
  paymentMethod: PaymentMethod;
  /** Parcela do crediário, ex.: '2/5'. */
  installmentInfo: string | null;
  /** Cartão da fatura (só em CARD_INVOICE). */
  cardId: number | null;
  cardColor: string | null;
}

export interface ExpenseList {
  month: string;
  items: ExpenseListItem[];
  totalPaid: number;
  totalPending: number;
}

// ---- Fatura do cartão ----

export interface CategoryTotal {
  categoryId: number | null;
  categoryName: string;
  categoryColor: string;
  total: number;
}

export interface CardInvoice {
  cardId: number;
  cardName: string;
  cardColor: string;
  month: string;
  dueDate: string;
  total: number;
  pendingTotal: number;
  paid: boolean;
  paidDate: string | null;
  purchases: VariableExpense[];
  /** Ocorrências de despesas fixas no cartão que caem nesta fatura. */
  fixedCharges: FixedExpenseInstance[];
  byCategory: CategoryTotal[];
}

// ---- Importação do Nubank ----

export type ImportRowKind = 'PURCHASE' | 'PAYMENT' | 'REFUND';
export type ImportRowStatus = 'NEW' | 'DUPLICATE' | 'IGNORED' | 'INVALID';

export interface ImportPreviewRow {
  line: number;
  date: string | null;
  title: string;
  description: string | null;
  amount: number | null;
  installmentInfo: string | null;
  kind: ImportRowKind | null;
  status: ImportRowStatus;
  statusReason: string | null;
  suggestedCategoryId: number | null;
  suggestedCategoryName: string | null;
  suggestionSource: 'HISTORY' | 'KEYWORD' | null;
  paymentMonth: string | null;
  externalId: string | null;
}

export interface ImportPreview {
  fileName: string;
  paymentMonth: string;
  rows: ImportPreviewRow[];
  summary: {
    newCount: number;
    duplicateCount: number;
    ignoredCount: number;
    invalidCount: number;
    newTotal: number;
  };
}

export interface ConfirmImportRow {
  date: string;
  description: string;
  amount: number;
  installmentInfo: string | null;
  categoryId: number | null;
  paymentMonth: string;
  externalId: string;
}

export interface ImportResult {
  batchId: number | null;
  imported: number;
  skippedDuplicates: number;
  total: number;
}

export interface ImportBatch {
  id: number;
  fileName: string;
  importedAt: string;
  rowCount: number;
  total: number;
  cardId: number | null;
  cardName: string | null;
}

// ---- Investimentos (renda fixa): título + movimentações ----

export type InvestmentType =
  'CDB' | 'LCI' | 'LCA' | 'TESOURO_SELIC' | 'TESOURO_IPCA' | 'TESOURO_PREFIXADO' | 'DEBENTURE' | 'POUPANCA' | 'OUTRO';
export type Liquidity = 'DAILY' | 'AT_MATURITY' | 'GRACE_PERIOD';
export type Indexer = 'CDI_PERCENT' | 'IPCA_PLUS' | 'PREFIXED' | 'SELIC_PLUS' | 'OTHER';
export type MovementType = 'INITIAL_DEPOSIT' | 'DEPOSIT' | 'PARTIAL_REDEMPTION' | 'FULL_REDEMPTION' | 'BALANCE_UPDATE';

export interface Investment {
  id: number;
  name: string;
  type: InvestmentType;
  holderId: number | null;
  holderName: string | null;
  bankId: number | null;
  bankName: string | null;
  maturityDate: string | null;
  liquidity: Liquidity;
  graceUntil: string | null;
  indexer: Indexer;
  rate: number | null;
  openedDate: string;
  closed: boolean;
  closedDate: string | null;
  /** Soma dos aportes: o valor investido original. */
  totalDeposited: number;
  totalRedeemed: number;
  balance: number;
  lastBalanceUpdate: string | null;
  /** Saldo + resgatado - aportado. */
  yieldAmount: number;
  yieldPercent: number;
  /** Quando o dinheiro fica disponível (aplicação, fim da carência ou vencimento). */
  availableFrom: string | null;
}

export interface Portfolio {
  items: Investment[];
  totalDeposited: number;
  totalBalance: number;
  totalYield: number;
  totalYieldPercent: number;
}

/** Condições contratadas do título (cadastro e edição). */
/** Titular ou banco: cadastro com só um nome. `inUse` = quantos títulos o usam. */
export interface RegistryItem {
  id: number;
  name: string;
  inUse: number;
}

export interface InvestmentTermsValues {
  name: string;
  type: InvestmentType;
  holderId: number | null;
  bankId: number | null;
  maturityDate: string | null;
  liquidity: Liquidity;
  graceUntil: string | null;
  indexer: Indexer;
  rate: number | null;
}

export interface CreateInvestmentValues extends InvestmentTermsValues {
  initialAmount: number;
  initialDate: string;
}

export interface Movement {
  id: number;
  type: MovementType;
  date: string;
  amount: number;
  note: string | null;
  balanceAfter: number;
}

export interface MovementValues {
  type: Exclude<MovementType, 'INITIAL_DEPOSIT'>;
  date: string;
  amount: number;
  note: string | null;
}
// ---- Receitas ----

export type IncomeType = 'UNIQUE' | 'RECURRING';
export type IncomeStatus = 'OVERDUE' | 'UPCOMING' | 'RECEIVED';

export interface IncomeItem {
  id: number;
  /** Preenchido quando é uma ocorrência de receita recorrente. */
  recurringId: number | null;
  description: string;
  amount: number;
  date: string;
  received: boolean;
  receivedDate: string | null;
  status: IncomeStatus;
}

export interface IncomeList {
  month: string;
  items: IncomeItem[];
  totalReceived: number;
  totalPending: number;
}

/** Valores do formulário de receita; a página decide se cria ou edita. */
export interface IncomeFormValues {
  type: IncomeType;
  description: string;
  amount: number;
  date: string | null;
  received: boolean;
  dayOfMonth: number | null;
  startMonth: string | null;
}

// ---- Metas ----
export type DeadlineStatus = 'ON_TIME' | 'LATE';

export interface GoalAllocation {
  investmentId: number;
  investmentName: string;
  bankName: string | null;
  /** Quanto do saldo do título conta para a meta (100 = vínculo direto). */
  percent: number;
  balance: number;
  /** Saldo x percentual. */
  contribution: number;
  closed: boolean;
  maturityDate: string | null;
  availableFrom: string | null;
  deadlineStatus: DeadlineStatus;
  daysLate: number;
}

export interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  targetDate: string;
  currentAmount: number;
  missingAmount: number;
  /** Pode passar de 100 quando o saldo supera o alvo. */
  percentDone: number;
  reached: boolean;
  /** Todos os títulos vinculados ficam disponíveis até o prazo. */
  deadlineOk: boolean;
  allocations: GoalAllocation[];
}

export interface GoalValues {
  name: string;
  targetAmount: number;
  targetDate: string;
}

export interface AllocationValues {
  investmentId: number;
  percent: number;
}

// ---- Dashboard ----
/** CASH: pelo pagamento (fatura no vencimento). COMPETENCE: pela data da compra. */
export type DashboardView = 'CASH' | 'COMPETENCE';

export interface Dashboard {
  month: string;
  view: DashboardView;
  income: { total: number; received: number; pending: number };
  /** `overdue`: parte do pendente já vencida (só na visão de caixa). */
  expense: { total: number; paid: number; pending: number; overdue: number };
  /** Previsto: entra - sai. */
  balance: number;
  /** Realizado: recebido - pago. */
  realizedBalance: number;
  byCategory: CategoryTotal[];
  /** O que é pago no mês (visão de caixa): igual ao total da tela de Despesas, em qualquer visão. */
  paymentsTotal: number;
}

// ---- Cartões de crédito ----
/** Cada cartão tem a própria fatura, com fechamento e vencimento próprios. */
export interface CreditCard {
  id: number;
  name: string;
  holderId: number | null;
  holderName: string | null;
  closingDay: number;
  dueDay: number;
  color: string;
  defaultCard: boolean;
  /** Compras + despesas fixas ligadas ao cartão. */
  inUse: number;
}

export interface CardValues {
  name: string;
  holderId: number | null;
  closingDay: number;
  dueDay: number;
  color: string;
  defaultCard: boolean;
}

/** Uma categoria no orçamento do mês (caixa). budget null = sem orçamento; categoryId null = sem categoria. */
export interface BudgetItem {
  categoryId: number | null;
  categoryName: string;
  categoryColor: string;
  budget: number | null;
  spent: number;
  /** budget - spent; negativo quando passou. */
  remaining: number | null;
}

export interface BudgetTotals {
  budgeted: number;
  spentBudgeted: number;
  /** Orçado - gasto nas categorias orçadas. */
  available: number;
  spentUnbudgeted: number;
  expectedIncome: number;
  /** Receitas previstas - orçamento (ou o gasto, se passou) - gasto fora do orçamento. */
  projectedLeftover: number;
}

export interface BudgetMonth {
  month: string;
  items: BudgetItem[];
  totals: BudgetTotals;
}

export interface BudgetSuggestion {
  categoryId: number;
  categoryName: string;
  categoryColor: string;
  amount: number;
}

export interface BudgetSuggestions {
  month: string;
  /** Quantos dos 3 meses anteriores tinham despesas (base da média). */
  basedOnMonths: number;
  items: BudgetSuggestion[];
}

/** Origem da despesa: compra/parcela ou despesa fixa (a categoria da fixa vale para todos os meses). */
export type ExpenseKind = 'PURCHASE' | 'FIXED';

/** Despesa sem categoria no caixa do mês. id é da compra ou da despesa fixa. */
export interface UncategorizedItem {
  kind: ExpenseKind;
  id: number;
  description: string;
  amount: number;
  /** Data da compra ou vencimento da fixa no mês. */
  date: string;
  paymentMethod: PaymentMethod;
  cardName: string | null;
  installmentInfo: string | null;
}