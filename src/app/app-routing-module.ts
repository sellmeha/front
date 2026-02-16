import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './features/donateur/pages/home/home.component';
import { FaireDonComponent } from './features/donateur/pages/faire-don/faire-don.component';
import { ImpactComponent } from './features/donateur/pages/impact/impact.component';
import { ConnexionComponent } from './features/donateur/pages/connexion/connexion.component';
import { AuthGuard } from './core/guards/auth-guard';
import { HistoriqueDon } from './features/donateur/pages/historique-don/historique-don';
import { OrganisationsComponent } from './features/donateur/components/organisations/organisations.component';
import { MesDons } from './features/donateur/pages/mes-dons/mes-dons';
import { Profil } from './features/donateur/pages/profil/profil.component';
import { ManagementDashboardComponent } from './features/management/pages/dashboard/dashboard.component';
import { ProjectFormComponent } from './features/management/pages/project-form/project-form.component';
import { ActivityFormComponent } from './features/management/pages/activity-form/activity-form.component';
import { AdminDashboardComponent } from './features/admin/pages/admin-dashboard/admin-dashboard.component';
import { AdminLayoutComponent } from './features/admin/components/admin-layout/admin-layout.component';
import { UserManagementComponent } from './features/admin/pages/user-management/user-management.component';
import { OrganisationManagementComponent } from './features/admin/pages/organisation-management/organisation-management.component';
import { DonateurUsersComponent } from './features/admin/pages/donateur-users/donateur-users.component';
import { OrganisateurUsersComponent } from './features/admin/pages/organisateur-users/organisateur-users.component';
import { SecteurManagementComponent } from './features/admin/pages/secteur-management/secteur-management.component';
import { InscriptionComponent } from './features/donateur/pages/inscription/inscription.component';


const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'connexion', component: ConnexionComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: 'faire-don', component: FaireDonComponent, canActivate: [AuthGuard] },
  { path: 'historique-don', component: HistoriqueDon, canActivate: [AuthGuard] },
  { path: 'mes-dons', component: MesDons, canActivate: [AuthGuard] },
  { path: 'donateur/profil', component: Profil, canActivate: [AuthGuard] },
  { path: 'organisations', component: OrganisationsComponent },
  { path: 'impact', component: ImpactComponent },

  // Admin Routes
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ADMIN'] },
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'donateur-users', component: DonateurUsersComponent },
      { path: 'organisateur-users', component: OrganisateurUsersComponent },
      { path: 'organisations', component: OrganisationManagementComponent },
      { path: 'secteurs', component: SecteurManagementComponent },

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ORG Management Routes (with sidebar layout)
  {
    path: 'management',
    loadComponent: () => import('./features/management/components/org-layout/org-layout.component').then(m => m.OrgLayoutComponent),
    canActivate: [AuthGuard],
    data: { roles: ['ORG', 'ADMIN'] },
    children: [
      { path: 'dashboard', component: ManagementDashboardComponent },
      { path: 'organisation', loadComponent: () => import('./features/management/pages/organisation/organisation.component').then(m => m.OrganisationComponent) },
      { path: 'projects', loadComponent: () => import('./features/management/pages/projects/projects.component').then(m => m.ProjectsComponent) },
      { path: 'activities', loadComponent: () => import('./features/management/pages/activities/activities.component').then(m => m.ActivitiesComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  // Project and Activity Forms (outside layout for cleaner URLs)
  {
    path: 'management/project/new',
    component: ProjectFormComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ORG', 'ADMIN'] }
  },
  {
    path: 'management/project/edit/:id',
    component: ProjectFormComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ORG', 'ADMIN'] }
  },
  {
    path: 'management/activity/new',
    component: ActivityFormComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ORG', 'ADMIN'] }
  },
  {
    path: 'management/activity/edit/:id',
    component: ActivityFormComponent,
    canActivate: [AuthGuard],
    data: { roles: ['ORG', 'ADMIN'] }
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
