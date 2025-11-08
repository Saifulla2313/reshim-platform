/**
 * DTOs для запросов к API offers
 */

export interface CreateOfferRequestDto {
  price: number;
  description: string;
  estimated_time?: string;
}

export interface AcceptOfferRequestDto {
  // Может быть пустым, ID отклика берется из URL
}

export interface RejectOfferRequestDto {
  rejection_reason?: string;
}

export interface ListOffersQueryDto {
  status?: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  page?: number;
  limit?: number;
  sortBy?: 'created_at' | 'price';
  sortOrder?: 'asc' | 'desc';
}
