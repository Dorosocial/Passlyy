export type SubscriptionTier = 'free' | 'pro' | 'premium';
export type SourceType = 'text' | 'file' | 'camera' | 'topic';
export type StudySetStatus = 'processing' | 'ready' | 'error';
export type QuestionType = 'mcq' | 'true_false' | 'short_answer' | 'essay';
export type QuizStyle = 'objective' | 'written' | 'mixed';

export interface Profile {
  id: string;
  display_name: string;
  email: string;
  university?: string;
  faculty?: string;
  subscription_tier: SubscriptionTier;
  created_at: string;
}

export interface StudySet {
  id: string;
  user_id: string;
  title: string;
  source_type: SourceType;
  raw_content?: string;
  status: StudySetStatus;
  is_public: boolean;
  university?: string;
  faculty?: string;
  course?: string;
  created_at: string;
}

export interface KeyPoint {
  text: string;
}

export interface MustRemember {
  fact: string;
  context?: string;
}

export interface Concept {
  name: string;
  definition: string;
  why_it_matters?: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface TopicNode {
  id: string;
  label: string;
  connections: string[];
}

export interface StudyBreakdown {
  id: string;
  study_set_id: string;
  summary: string;
  key_points: string[];
  must_remember: MustRemember[];
  concepts: Concept[];
  key_terms: KeyTerm[];
  topic_map: TopicNode[];
  created_at: string;
}

export interface Question {
  id: string;
  study_set_id: string;
  question_type: QuestionType;
  question_text: string;
  options?: string[];
  correct_answer: string;
  explanation: string;
  difficulty: number;
}

export interface QuizSession {
  id: string;
  user_id: string;
  study_set_id: string;
  question_count: number;
  quiz_style: QuizStyle;
  score: number;
  total_answered: number;
  max_streak: number;
  completed_at?: string;
  created_at: string;
}

export interface QuizAttempt {
  questionId: string;
  questionText: string;
  selected: string;
  correct: boolean;
  correctAnswer: string;
  explanation: string;
}
