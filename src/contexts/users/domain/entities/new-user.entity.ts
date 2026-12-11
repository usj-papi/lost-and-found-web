import { CreateUser } from './create-user.entity';
import { UserRole } from './user.entity';

// A user created by an admin, who can also choose the role
export type NewUser = CreateUser & { role: UserRole };
