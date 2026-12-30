export interface AvailabilityQuery {
  checkIn?: string;
  checkOut?: string;
  categoryId?: string;
}

export interface BookingSummary {
  id: string;
  roomId: string;
  customerId: string;
  checkIn: string;
  checkOut: string;
  status: string;
  totalPrice: number;
}

export interface RoomStatusSummary {
  id: string;
  roomNumber: string;
  status: string;
  categoryName: string;
}
