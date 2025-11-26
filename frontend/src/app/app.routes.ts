import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router, CanMatchFn } from '@angular/router';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { SpendingsComponent } from './components/spendings/spendings.component';
import { HeadingsManagerComponent } from './components/headings/headings-manager.component';
import { ExportComponent } from './components/export/export.component';
import { authGuard } from './guards/auth.guard';
import { AuthService } from './services/auth.service';

const isAuthenticatedGuard: CanMatchFn = () => {
  const authService = inject(AuthService);
  return authService.isAuthenticated();
};

const isNotAuthenticatedGuard: CanMatchFn = () => {
  const authService = inject(AuthService);
  return !authService.isAuthenticated();
};

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/spendings',
    pathMatch: 'full',
    canMatch: [isAuthenticatedGuard]
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
    canMatch: [isNotAuthenticatedGuard]
  },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'spendings', component: SpendingsComponent, canActivate: [authGuard] },
  { path: 'headings', component: HeadingsManagerComponent, canActivate: [authGuard] },
  { path: 'export', component: ExportComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];
