import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { Contact } from './pages/contact/contact';
import { Home } from './pages/home/home';
import { Users } from './pages/users/users';
import { authRoutes } from './routes/auth.routes';
import { lostObjectRoutes } from './routes/lost-object.routes';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      ...lostObjectRoutes,
      {
        path: 'users',
        canActivate: [authGuard],
        component: Users,
      },
    ],
  },
  {
    path: 'contact',
    component: Contact,
  },
  {
    path: 'auth',
    children: authRoutes,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
