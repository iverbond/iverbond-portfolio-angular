import { Routes } from '@angular/router';
import { authGuard } from './admin/auth';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home') },
  { path: 'admin/login', title: 'Connexion — Admin', loadComponent: () => import('./admin/login') },
  { path: 'admin/forgot', title: 'Mot de passe oublié — Admin', loadComponent: () => import('./admin/recover') },
  { path: 'admin/reset', title: 'Nouveau mot de passe — Admin', loadComponent: () => import('./admin/recover') },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/layout'),
    children: [
      { path: '', title: 'Tableau de bord — Admin', loadComponent: () => import('./admin/dashboard') },
      { path: 'memories', title: 'Memories — Admin', loadComponent: () => import('./admin/memories') },
      { path: 'histoire', title: 'Histoire — Admin', loadComponent: () => import('./admin/chapters') },
      { path: 'projets', title: 'Projets — Admin', loadComponent: () => import('./admin/projects') },
      { path: 'profil', title: 'Profil — Admin', loadComponent: () => import('./admin/profile') },
      { path: 'messages', title: 'Messages — Admin', loadComponent: () => import('./admin/messages') },
      { path: 'compte', title: 'Mon compte — Admin', loadComponent: () => import('./admin/account') },
      { path: 'systeme', title: 'Système — Admin', loadComponent: () => import('./admin/system') },
    ],
  },
  { path: '**', redirectTo: '' },
];
