/**
 * Тип для отклика (offer)
 */

export interface Offer {
  id: string;
  task_id: string;
  tasker_id: string;
  price: string;
  description: string;
  estimated_time: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  rejection_reason: string | null;
  accepted_at: Date | null;
  rejected_at: Date | null;
  withdrawn_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';
