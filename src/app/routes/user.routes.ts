import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth-guard';
import { UserCreate } from '../pages/user-create/user-create';
import { UserEdit } from '../pages/user-edit/user-edit';
import { Users } from '../pages/users/users';

export const userRoutes: Routes = [
  {
    path: 'users',
    canActivate: [authGuard],
    component: Users,
  },
  // No guard yet: we protect these two routes in class
  {
    path: 'users/new',
    component: UserCreate,
  },
  {
    path: 'users/:id/edit',
    component: UserEdit,
  },
];
