
export interface SubTopic {
  id: string;
  title: string;
}

export interface Training {
  id: number;
  title: string;
  subTopics: SubTopic[];
  frequency: string;
  category: 'clinical' | 'compliance' | 'safety' | 'management';
}

export interface TrainingEvent {
  id: string;
  trainingId: number;
  subTopicId?: string;
  date: string; // ISO format
  staffCount: number;
  status: 'planned' | 'completed';
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  joinedAt: string;
}

export interface TrainingRecord {
  id: string;
  staffId: string;
  trainingId: number;
  subTopicId?: string;
  completedAt: string;
  fiscalYear: number; // 年度管理用
  notes?: string;
}

export interface TrainingContext {
  date: string;
  timeRange: string;
  location: string;
  instructor: string;
  attendeeIds: string[];
}

export interface SavedContent {
  id: string;
  trainingId: number;
  subTopicId: string;
  title: string;
  instructorContent: string;
  studentContent: string;
  duration: string; // '30min'などの固定から文字列へ変更
  savedAt: string;
  fiscalYear: number;
  linkedEventId?: string; 
  isReported?: boolean;   
  formalReportData?: TrainingReportData; 
  preparationContext?: TrainingContext;
}

export interface TrainingReportData {
  reportDate: string;
  reporterName: string;
  introText: string;
  trainingTitle: string;
  trainingDateTime: string;
  location: string;
  instructor: string;
  attendeesCount: number;
  attendeeNames: string[];
  summaryContent: string;
}

export enum ViewMode {
  DASHBOARD = 'dashboard',
  TRAINING_LIST = 'training_list',
  STAFF_LIST = 'staff_list',
  AI_CONSULTANT = 'ai_consultant',
  LIBRARY = 'library'
}
