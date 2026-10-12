export type RoleType =
  | 'STUDENT'
  | 'FACULTY'
  | 'STAFF'
  | 'CLUB_COORDINATOR'
  | 'HOD'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface UserSummary {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: RoleType;
  departmentId?: number;
  departmentName?: string;
  status: UserStatus;
  avatarUrl?: string;
  rollNumber?: string;
  batch?: string;
  semester?: number;
  section?: string;
  employeeId?: string;
  designation?: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserSummary;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: RoleType;
  departmentId?: number;
  rollNumber?: string;
  batch?: string;
  semester?: number;
  section?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface PasswordChangeRequest {
  oldPassword: string;
  newPassword: string;
}
