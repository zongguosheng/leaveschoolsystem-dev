// backend/src/models/auth.model.ts

export interface User {
  id: number;
  username: string;
  password?: string;
  name: string;
  avatar?: string;
  email?: string;
  phone?: string;
  gender?: string;
  department?: string;
  studentNo?: string;
  userType: number;
  status: number;
  lastLoginTime?: string;
  lastLoginIp?: string;
  createTime?: string;
  updateTime?: string;
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  refreshToken: string;
  expiresIn: number;
  userInfo: Omit<User, 'password'> & {
    roles: string[];
    permissions: string[];
  };
}

export interface JwtPayload {
  userId: number;
  username: string;
  userType: number;
}
