// PATCH /users/:id: send only the fields that change
export type UpdateUserDTO = {
  username?: string;
  password?: string;
  name?: string;
  email?: string;
  role?: 'visitor' | 'admin';
};
