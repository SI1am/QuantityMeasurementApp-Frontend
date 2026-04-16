export interface User {
  email: string;
  name: string;
  provider: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  email: string;
  name: string;
  provider: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}
