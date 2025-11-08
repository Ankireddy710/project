import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Department {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface FeedbackCategory {
  id: string;
  name: string;
  department_id: string;
  created_at: string;
}

export interface Feedback {
  id: string;
  parent_name: string;
  parent_email: string;
  student_name: string;
  student_id: string;
  category_id: string;
  subject: string;
  message: string;
  sentiment: string;
  sentiment_score: number;
  priority: string;
  status: string;
  routed_to_department: string | null;
  admin_response: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeedbackWithDetails extends Feedback {
  feedback_categories?: FeedbackCategory;
  departments?: Department;
}
