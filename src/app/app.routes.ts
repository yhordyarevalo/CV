import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./blueprint/blueprint.page').then((m) => m.BlueprintPage),
    title: 'Yhordy Arevalo · DevOps y Cloud en Azure · Desarrollo Full Stack',
  },
  {
    path: 'cv',
    loadComponent: () => import('./classic/classic-cv.page').then((m) => m.ClassicCvPage),
    title: 'Yhordy Arevalo · CV',
  },
  { path: '**', redirectTo: '' },
];
