import { Routes } from '@angular/router';
import { DashboardLayout } from './components/dashboard-layout/dashboard-layout';
import { Contact } from './pages/contact/contact';
import { Home } from './pages/home/home';
import { authRoutes } from './routes/auth.routes';
import { lostObjectRoutes } from './routes/lost-object.routes';
import { userRoutes } from './routes/user.routes';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayout,
    children: [
      {
        path: '',
        component: Home,
        pathMatch: 'full',
      },
      ...lostObjectRoutes,
      ...userRoutes,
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
