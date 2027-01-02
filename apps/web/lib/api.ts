export interface ApiWrapper<T> {
  success: boolean;
  data: {
    data: T;
    meta?: Record<string, unknown>;
  };
  timestamp: string;
  requestId?: string;
}

export interface RoomCategory {
  id: string;
  name: string;
  slug?: string;
  basePrice?: number | string;
  maxOccupancy?: number;
}

export interface Room {
  id: string;
  roomNumber?: string;
  name?: string;
  status?: string;
  category?: RoomCategory;
  hotel?: { 
    name?: string; address?: string 
  };
}

export interface RoomHistoryEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  createdAt: string;
  details: Record<string, any>;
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

export interface CustomerPayload {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface StaffDashboard {
  occupancyRate: number;
  totalRooms: number;
  occupiedRooms: number;
  arrivals: number;
  departures: number;
  totalBookings: number;
}

export interface StaffRoomStatus {
  id: string;
  roomNumber: string;
  status: string;
  categoryName: string;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const defaultHeaders = {
  'Content-Type': 'application/json',
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`API request failed: ${response.status} ${response.statusText} ${body}`);
  }

  const payload = (await response.json()) as ApiWrapper<T>;
  if (!payload.success) {
    throw new Error('API returned unsuccessful response');
  }

  return payload.data.data;
}

export async function fetchAvailableRooms(query: {
  checkIn?: string;
  checkOut?: string;
  categoryId?: string;
} = {}) {
  const params = new URLSearchParams();
  if (query.checkIn) params.set('checkIn', query.checkIn);
  if (query.checkOut) params.set('checkOut', query.checkOut);
  if (query.categoryId) params.set('categoryId', query.categoryId);

  return request<Room[]>(`/rooms/available?${params.toString()}`);
}

export async function fetchRoomCategories() {
  return request<RoomCategory[]>('/rooms/categories');
}

export async function fetchRoomDetails(roomId: string) {
  return request<Room>(`/rooms/${roomId}`);
}

export async function fetchRoomHistory(roomId: string) {
  return request<RoomHistoryEntry[]>(`/rooms/${roomId}/history`);
}

export async function createOrUpdateCustomer(customer: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}) {
  return request<CustomerPayload>('/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  });
}

export async function createBooking(payload: {
  customerId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  source?: string;
  specialRequests?: string;
}) {
  return request<BookingSummary>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function cancelBooking(bookingId: string) {
  return request<BookingSummary>(`/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
  });
}

export async function fetchStaffDashboard() {
  return request<StaffDashboard>('/staff/dashboard');
}

export async function fetchStaffRoomStatuses() {
  return request<StaffRoomStatus[]>('/staff/rooms/status');
}
