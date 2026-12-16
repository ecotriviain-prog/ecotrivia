import type { MediaAsset } from './media';

/**
 * Returns after delivery. Plants are never sent back: one that arrives damaged or dead is reported
 * with photos within the plant-guarantee window and replaced or refunded. Other items come back
 * within the returns window, unused. The team approves or rejects every request.
 */
export type ReturnStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED' | 'REFUNDED' | 'REPLACED' | 'WITHDRAWN';
export type ReturnReason = 'DAMAGED' | 'DEAD_PLANT' | 'WRONG_ITEM' | 'NOT_AS_DESCRIBED' | 'CHANGED_MIND';
export type ReturnResolution = 'REFUND' | 'REPLACEMENT';

export interface ReturnReasonInfo {
  id: ReturnReason;
  label: string;
  /** Can be chosen for plants / for other items. */
  plants: boolean;
  others: boolean;
  /** At least one photo is needed. */
  photos: boolean;
  /** The return fee is taken off the refund (change of mind only). */
  fee: boolean;
}

export const RETURN_REASONS: ReturnReasonInfo[] = [
  { id: 'DAMAGED', label: 'Arrived damaged or broken', plants: true, others: true, photos: true, fee: false },
  { id: 'DEAD_PLANT', label: 'Plant arrived dead or dying', plants: true, others: false, photos: true, fee: false },
  { id: 'WRONG_ITEM', label: 'Wrong item sent', plants: true, others: true, photos: true, fee: false },
  { id: 'NOT_AS_DESCRIBED', label: 'Not as described', plants: false, others: true, photos: false, fee: false },
  { id: 'CHANGED_MIND', label: 'Changed my mind', plants: false, others: true, photos: false, fee: true },
];
export const returnReason = (id: ReturnReason) => RETURN_REASONS.find((r) => r.id === id) as ReturnReasonInfo;

export const RETURN_STATUS_LABEL: Record<ReturnStatus, string> = {
  REQUESTED: 'Waiting for review',
  APPROVED: 'Approved',
  REJECTED: 'Not accepted',
  RECEIVED: 'Received',
  REFUNDED: 'Refunded',
  REPLACED: 'Replacement sent',
  WITHDRAWN: 'Withdrawn',
};

/** Still holds its items: a line can't be asked about twice while one of these is open or done. */
export const RETURN_ACTIVE: ReturnStatus[] = ['REQUESTED', 'APPROVED', 'RECEIVED', 'REFUNDED', 'REPLACED'];

export const RETURN_LIMITS = { photosMax: 5, detailsMax: 500, teamNoteMax: 500, upiMax: 100, referenceMax: 100 } as const;

/** A UPI ID: name@bank (e.g. asha.verma@okhdfcbank). */
export const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/;

/**
 * The money for a return. RAZORPAY: sent back to the account the order was paid from (STARTED until
 * the bank confirms). BY_HAND: paid by the team (cash-on-delivery orders, to the customer's UPI ID).
 */
export interface ReturnRefund {
  method: 'RAZORPAY' | 'BY_HAND';
  status: 'STARTED' | 'REFUNDED' | 'FAILED';
  amount: number;
  /** Razorpay's refund id, or the team's UPI transaction reference. */
  reference?: string;
  at: string;
}

/** One order line in a return request. */
export interface ReturnLine {
  lineNo: number;
  name: string;
  variantName?: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  isPlant: boolean;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  status: ReturnStatus;
  reason: ReturnReason;
  resolution: ReturnResolution;
  details?: string;
  items: ReturnLine[];
  photos: MediaAsset[];
  itemsTotal: number;
  fee: number;
  refundAmount: number;
  /** The team's words to the shopper. */
  teamNote?: string;
  /** Cash on delivery: where the refund goes. */
  refundUpi?: string;
  refund?: ReturnRefund;
  createdAt: string;
  decidedAt?: string;
}

/** An order line and how much of it can still be returned or reported. */
export interface ReturnableLine {
  lineNo: number;
  name: string;
  variantName?: string;
  imageUrl?: string;
  unitPrice: number;
  isPlant: boolean;
  ordered: number;
  /** How many can still be asked about (0 when none). */
  available: number;
  /** Last moment to ask, when a window applies. */
  until?: string;
  /** Why it can't be asked about, when available is 0. */
  why?: string;
}

/** Everything the "Return or report a problem" form needs for one order. */
export interface OrderReturns {
  deliveredAt?: string;
  /** Taken off change-of-mind refunds. */
  returnFee: number;
  /** Refunds go back through Razorpay; otherwise (cash on delivery) to a UPI ID the customer gives. */
  paidOnline: boolean;
  lines: ReturnableLine[];
  requests: ReturnRequest[];
}

export interface ReturnInput {
  reason: ReturnReason;
  resolution: ReturnResolution;
  details?: string;
  items: { lineNo: number; quantity: number }[];
  /** Uploaded return photos, in order. */
  photoIds: string[];
  /** Needed for a refund on a cash-on-delivery order. */
  refundUpi?: string;
}

// ---- Admin ----------------------------------------------------------------------------------

/**
 * What the team can do to a request. REFUND sends the money back through Razorpay; REFUND_BY_HAND
 * records a refund the team paid themselves (cash on delivery, or if Razorpay can't).
 */
export type ReturnAction = 'APPROVE' | 'REJECT' | 'RECEIVED' | 'REPLACED' | 'REFUND' | 'REFUND_BY_HAND';

export const RETURN_ACTION_STATUS: Record<ReturnAction, ReturnStatus> = {
  APPROVE: 'APPROVED',
  REJECT: 'REJECTED',
  RECEIVED: 'RECEIVED',
  REPLACED: 'REPLACED',
  REFUND: 'REFUNDED',
  REFUND_BY_HAND: 'REFUNDED',
};

/** Items other than plants come back to us before the refund; plants never do. */
export const returnSendsItemsBack = (r: { items: { isPlant: boolean }[] }) => r.items.some((i) => !i.isPlant);

/**
 * The team's next steps for a request. A refund follows approval for plants (never sent back) and
 * receipt for other items; paidOnline offers Razorpay first, by hand always.
 */
export function returnActions(
  r: { status: ReturnStatus; resolution: ReturnResolution; items: { isPlant: boolean }[]; refund?: Pick<ReturnRefund, 'status'> },
  paidOnline: boolean,
): ReturnAction[] {
  if (r.status === 'REQUESTED') return ['APPROVE', 'REJECT'];
  const refundStep: ReturnAction[] = paidOnline ? ['REFUND', 'REFUND_BY_HAND'] : ['REFUND_BY_HAND'];
  if (r.status === 'APPROVED') {
    if (r.resolution === 'REPLACEMENT') return ['REPLACED'];
    return returnSendsItemsBack(r) ? ['RECEIVED'] : refundStep;
  }
  if (r.status === 'RECEIVED') return refundStep;
  return [];
}

/** The admin list's tabs. */
export const RETURN_GROUPS = {
  waiting: ['REQUESTED'],
  open: ['APPROVED', 'RECEIVED'],
  done: ['REFUNDED', 'REPLACED'],
  closed: ['REJECTED', 'WITHDRAWN'],
} as const satisfies Record<string, readonly ReturnStatus[]>;
export type ReturnGroup = keyof typeof RETURN_GROUPS;

/** One step in a request's history. */
export interface ReturnEvent {
  status: ReturnStatus;
  note?: string;
  /** Admin email, or "Customer". */
  by?: string;
  at: string;
}

/** A request as the team sees it on the order page. */
export interface AdminReturn extends ReturnRequest {
  events: ReturnEvent[];
  actions: ReturnAction[];
  paidOnline: boolean;
  /** Why the last Razorpay refund failed. */
  refundError?: string;
}

export interface AdminReturnRow {
  id: string;
  orderId: string;
  createdAt: string;
  status: ReturnStatus;
  reason: ReturnReason;
  resolution: ReturnResolution;
  customerName: string;
  email: string;
  itemCount: number;
  plants: boolean;
  photoCount: number;
  refundAmount: number;
}

export interface AdminReturnList {
  items: AdminReturnRow[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<ReturnGroup, number>;
}

export interface AdminReturnQuery {
  group?: ReturnGroup;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ReturnActionInput {
  action: ReturnAction;
  /** Shown to the customer (on their order and in the email). Needed to reject. */
  note?: string;
  /** REFUND_BY_HAND: the UPI transaction reference. */
  reference?: string;
}
