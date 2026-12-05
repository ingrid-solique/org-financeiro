export interface Category {
  id: number;
  name: string;
  color: string;
}

export interface FixedExpenseDefinition {
  id: number;
  description: string;
  amount: number;
  dueDay: number;
  categoryId: number | null;
  categoryName: string | null;
  active: boolean;
}

export interface FixedExpenseInstance {
  id: number;
  fixedExpenseId: number;
  description: string;
  categoryName: string | null;
  amount: number;
  dueDate: string;
  paid: boolean;
  paidDate: string | null;
}

export interface CreateFixedExpensePayload {
  description: string;
  amount: number;
  dueDay: number;
  categoryId: number | null;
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
}

export interface CreateVariableExpensePayload {
  date: string;
  description: string;
  amount: number;
  categoryId: number | null;
  installmentInfo: string | null;
  paymentMonth: string | null;
  notes: string | null;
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
}

// ---- Lista unificada do mês ----

export type ExpenseItemKind = 'FIXED' | 'CARD_INVOICE';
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
  month: string;
  dueDate: string;
  total: number;
  pendingTotal: number;
  paid: boolean;
  paidDate: string | null;
  purchases: VariableExpense[];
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
