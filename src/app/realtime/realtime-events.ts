export interface OrderChangedEvent {
  orderId: string;
  rowVersion: number;
  status: string;
}

export interface StockChangedEvent {
  productIds: string[];
}
