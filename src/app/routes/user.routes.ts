import { Routes } from '@angular/router';
import { adminGuard } from '../guards/admin-guard';
import { UserCreate } from '../pages/user-create/user-create';
import { UserEdit } from '../pages/user-edit/user-edit';
import { Users } from '../pages/users/users';

export const userRoutes: Routes = [
  {
    path: 'users',
    canActivate: [adminGuard],
    component: Users,
  },
  {
    path: 'users/new',
    canActivate: [adminGuard],
    component: UserCreate,
  },
  {
    path: 'users/:id/edit',
    canActivate: [adminGuard],
    component: UserEdit,
  },
];
