import { Routes } from '@angular/router';
import { adminGuard } from '../guards/admin-guard';
import { EditLostObject } from '../pages/edit-lost-object/edit-lost-object';
import { LostObjectsDetail } from '../pages/lost-objects-detail/lost-objects-detail';
import { LostObjects } from '../pages/lost-objects/lost-objects';

export const lostObjectRoutes: Routes = [
  {
    path: 'lost-objects',
    component: LostObjects,
  },
  {
    path: 'lost-objects/:id',
    component: LostObjectsDetail,
  },
  {
    path: 'lost-objects/:id/edit',
    canActivate: [adminGuard],
    component: EditLostObject,
  },
];
