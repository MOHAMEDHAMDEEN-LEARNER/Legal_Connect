// Database type definitions for Legal Connect

export type UserRole = 'lawyer' | 'client' | 'researcher';
export type CaseStatus = 'pending' | 'in_review' | 'active' | 'completed' | 'closed';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type ConsultationStatus = 'pending' | 'accepted' | 'rejected' | 'completed';
export type DocumentType = 'legal_notice' | 'judgment' | 'contract' | 'evidence' | 'other';
export type AnalysisStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type InsightType = 'prediction' | 'precedent' | 'recommendation' | 'analysis';
export type NotificationType = 'case_update' | 'message' | 'consultation' | 'rating' | 'system';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  profile_picture?: string;
  created_at: string;
  updated_at: string;
}

export interface LawyerProfile {
  id: string;
  user_id: string;
  specialization?: string[];
  bar_registration_number?: string;
  verification_status: VerificationStatus;
  years_of_experience?: number;
  languages?: string[];
  working_hours?: Record<string, any>;
  consultation_fee?: number;
  location?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
}

export interface Case {
  id: string;
  client_id: string;
  lawyer_id?: string;
  case_title: string;
  case_type?: string;
  description?: string;
  status: CaseStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  case_id: string;
  uploaded_by: string;
  document_name: string;
  document_type?: DocumentType;
  file_url: string;
  file_size?: number;
  analysis_status: AnalysisStatus;
  analysis_result?: Record<string, any>;
  created_at: string;
}

export interface CaseInsight {
  id: string;
  case_id: string;
  insight_type: InsightType;
  content: string;
  confidence_score?: number;
  relevant_judgments?: Record<string, any>;
  created_at: string;
}

export interface ConsultationRequest {
  id: string;
  client_id: string;
  lawyer_id: string;
  case_id?: string;
  message?: string;
  status: ConsultationStatus;
  scheduled_time?: string;
  created_at: string;
  updated_at: string;
}

export interface Rating {
  id: string;
  lawyer_id: string;
  client_id: string;
  case_id?: string;
  rating: number;
  review?: string;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  case_id?: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface ResearchDocument {
  id: string;
  uploaded_by: string;
  title: string;
  document_type?: string;
  category?: string;
  tags?: string[];
  file_url: string;
  summary?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  created_at: string;
}
