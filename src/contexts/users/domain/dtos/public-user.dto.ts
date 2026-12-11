export type PublicUserDTO = {
  id: string;
  username: string;
  name: string;
  // Null only for old accounts created before the email was required
  email: string | null;
  role: 'visitor' | 'admin';
  created_at: string;
};
