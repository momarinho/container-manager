export interface User {
  id: string;
  username: string;
  createdAt: string;
  isAdmin?: boolean;
  role?: string;
}
