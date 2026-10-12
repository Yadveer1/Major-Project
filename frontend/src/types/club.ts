export type ClubTaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';

export type ApplicationStatus =
  | 'APPLIED'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'SELECTED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface ClubResponse {
  id: number;
  name: string;
  code: string;
  description: string;
  departmentId?: number;
  departmentName?: string;
  coordinatorId: number;
  coordinatorName: string;
  coordinatorEmail?: string;
  logoUrl?: string;
  bannerUrl?: string;
  memberCount: number;
  active: boolean;
  createdAt: string;
}

export interface ClubMemberResponse {
  id: number;
  clubId: number;
  userId: number;
  userName: string;
  userEmail: string;
  role: string;
  joinedAt: string;
}

export interface ClubRecruitmentResponse {
  id: number;
  clubId: number;
  title: string;
  description: string;
  openPositions: string[];
  deadline: string;
  active: boolean;
  applicationCount: number;
  createdAt: string;
}

export interface ClubApplicationResponse {
  id: number;
  recruitmentId: number;
  recruitmentTitle?: string;
  clubId: number;
  clubName?: string;
  applicantId: number;
  applicantName: string;
  applicantEmail: string;
  applicantRollNumber?: string;
  positionApplied: string;
  statementOfPurpose: string;
  portfolioUrl?: string;
  status: ApplicationStatus;
  decisionNotes?: string;
  appliedAt: string;
}

export interface ClubTaskResponse {
  id: number;
  clubId: number;
  title: string;
  description?: string;
  assigneeId?: number;
  assigneeName?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: ClubTaskStatus;
  dueDate?: string;
  createdAt: string;
}

export interface CreateClubRequest {
  name: string;
  code: string;
  description: string;
  departmentId?: number;
  coordinatorId?: number;
  logoUrl?: string;
}

export interface CreateRecruitmentRequest {
  title: string;
  description: string;
  openPositions: string[];
  deadline: string;
}

export interface ApplyRecruitmentRequest {
  positionApplied: string;
  statementOfPurpose: string;
  portfolioUrl?: string;
}

export interface CreateClubTaskRequest {
  title: string;
  description?: string;
  assigneeId?: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
}
