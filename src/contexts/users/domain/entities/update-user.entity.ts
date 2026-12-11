import { UserRole } from './user.entity';

// The fields an edit can change. All optional: only the changed ones are sent.
export type UpdateUser = Partial<{
  username: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}>;
