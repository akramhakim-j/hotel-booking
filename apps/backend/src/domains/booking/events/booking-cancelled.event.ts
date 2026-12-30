export class BookingCancelledEvent {
  constructor(
    public readonly bookingId: string,
    public readonly roomId: string,
    public readonly customerId: string,
    public readonly performedBy: string,
  ) {}
}
