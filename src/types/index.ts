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

export interface FixedExpenseMonthView {
  month: string;
  instances: FixedExpenseInstance[];
  totalPaid: number;
  totalPending: number;
}

export interface CreateFixedExpensePayload {
  description: string;
  amount: number;
  dueDay: number;
  categoryId: number | null;
}
