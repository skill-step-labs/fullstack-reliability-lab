export type CheckoutResult = {
  orderId: string;
  charged: boolean;
};

export class CheckoutService {
  private readonly responses = new Map<string, CheckoutResult>();
  private orderSequence = 0;

  get createdOrders() {
    return this.orderSequence;
  }

  checkout(idempotencyKey: string): CheckoutResult {
    const existing = this.responses.get(idempotencyKey);
    if (existing) return existing;

    this.orderSequence += 1;
    const result = {
      orderId: `order-${this.orderSequence}`,
      charged: true,
    };

    this.responses.set(idempotencyKey, result);
    return result;
  }
}
