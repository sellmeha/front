import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../core/services/auth.service';
import { Observable } from 'rxjs';
import { User } from '../../../../core/services/auth.service';
import { NotificationBellComponent } from '../../../../components/notification-bell/notification-bell.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-org-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatToolbarModule,
    MatButtonModule,
    NotificationBellComponent
  ],
  template: `
    <div class="flex flex-col h-screen overflow-hidden bg-slate-50">
      <!-- High-End Glass Toolbar -->
      <mat-toolbar class="!z-10 !bg-white/80 !backdrop-blur-xl !text-slate-800 !shadow-sm border-b border-slate-100 relative">
        <button mat-icon-button (click)="sidenav.toggle()" class="!text-teal-600 hover:!bg-teal-50 transition-colors">
          <mat-icon>menu</mat-icon>
        </button>
        <div class="flex items-center gap-3 ml-2 group cursor-pointer">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white font-black text-xl shadow-teal-100 shadow-xl transform group-hover:rotate-0 transition-transform -rotate-3 uppercase tracking-tighter">
            G
          </div>
          <span class="font-black text-xl tracking-tighter text-slate-800">Gestion <span class="text-teal-600">Org</span></span>
        </div>
        <span class="flex-1"></span>
        <app-notification-bell></app-notification-bell>
        <div class="hidden md:flex items-center gap-3 mr-4 ml-4 pl-4 border-l border-slate-200" *ngIf="user$ | async as user">
          <div class="text-right hidden lg:block">
            <p class="text-sm font-black text-slate-800 leading-none">{{ user.username }}</p>
            <p class="text-[9px] font-bold text-teal-500 uppercase tracking-widest mt-1 opacity-70 italic">Administrateur</p>
          </div>
          <div class="p-0.5 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-500">
            <div class="w-10 h-10 rounded-[10px] bg-white flex items-center justify-center text-teal-600 font-black shadow-sm overflow-hidden">
               <span class="text-lg">{{ user.username.charAt(0).toUpperCase() }}</span>
            </div>
          </div>
        </div>
      </mat-toolbar>

      <mat-sidenav-container class="flex-1 overflow-hidden">
        <mat-sidenav #sidenav mode="side" opened class="!w-[310px] !bg-white !border-r !border-slate-100 relative">
          <!-- Ambient Texture -->
          <div class="absolute inset-0 sidebar-texture opacity-[0.04] pointer-events-none"></div>

          <div class="relative z-10 flex flex-col h-full">
            <!-- Organization Branding Section -->
            <div class="p-6">
              <div class="p-5 rounded-[2rem] bg-gradient-to-br from-teal-500/[0.04] to-transparent border border-teal-50 flex items-center gap-4 transition-all hover:bg-white hover:shadow-xl hover:shadow-teal-500/5 group" *ngIf="user$ | async as user">
                <div class="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-teal-600 shadow-xl shadow-teal-100/50 group-hover:scale-110 transition-transform">
                  <mat-icon class="!text-2xl">corporate_fare</mat-icon>
                </div>
                <div class="overflow-hidden">
                  <p class="text-[9px] font-black text-teal-400 uppercase tracking-[0.25em] mb-1">Entité Active</p>
                  <p class="text-sm font-black text-slate-800 truncate tracking-tight">{{ user.orgId || 'Mon Organisation' }}</p>
                </div>
              </div>
            </div>
            
            <nav class="flex-1 px-5 space-y-1.5 overflow-y-auto pb-8 custom-sidebar-nav">
              <a routerLink="/management/dashboard" routerLinkActive="nav-item-active" #rlaDashboard="routerLinkActive" class="nav-item group">
                <div class="nav-icon-box bg-teal-50 text-teal-600 group-hover:scale-110 transition-transform active-glow-teal">
                  <mat-icon>dashboard</mat-icon>
                </div>
                <span>Tableau de bord</span>
              </a>

              <div class="section-divider mt-8 mb-4">
                <div class="h-4 w-1 bg-teal-400 rounded-full mr-3 shadow-teal-100 shadow-md"></div>
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pilotage Impact</span>
              </div>

              <a routerLink="/management/organisation" routerLinkActive="nav-item-active" #rlaOrg="routerLinkActive" class="nav-item group">
                <div class="nav-icon-box bg-teal-50 text-teal-600 group-hover:scale-110 transition-transform active-glow-teal">
                  <mat-icon>business</mat-icon>
                </div>
                <span>Mon Organisation</span>
              </a>
              <a [routerLink]="['/management/organisation']" [queryParams]="{view: 'projects'}" 
                 [class.nav-item-active]="isProjectsActive()" 
                 class="nav-item group">
                <div class="nav-icon-box bg-pink-50 text-pink-600 group-hover:scale-110 transition-transform active-glow-pink">
                  <mat-icon>hub</mat-icon>
                </div>
                <span>Mes Projets</span>
              </a>
              <a [routerLink]="['/management/organisation']" [queryParams]="{view: 'activities'}" 
                 [class.nav-item-active]="isActivitiesActive()" 
                 class="nav-item group">
                <div class="nav-icon-box bg-amber-50 text-amber-500 group-hover:scale-110 transition-transform active-glow-amber">
                  <mat-icon>auto_awesome</mat-icon>
                </div>
                <span>Activités & Events</span>
              </a>

              <div class="section-divider mt-8 mb-4">
                <div class="h-4 w-1 bg-pink-400 rounded-full mr-3 shadow-pink-100 shadow-md"></div>
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions Rapides</span>
              </div>

              <a routerLink="/management/project/new" routerLinkActive="nav-item-active" #rlaNewProject="routerLinkActive" class="nav-item group">
                <div class="nav-icon-box bg-teal-50 text-teal-600 group-hover:scale-110 transition-transform active-glow-teal">
                  <mat-icon>add_circle</mat-icon>
                </div>
                <span>Lancer un Projet</span>
              </a>
              <a routerLink="/management/activity/new" routerLinkActive="nav-item-active" #rlaNewActivity="routerLinkActive" class="nav-item group">
                <div class="nav-icon-box bg-pink-50 text-pink-600 group-hover:scale-110 transition-transform active-glow-pink">
                  <mat-icon>stars</mat-icon>
                </div>
                <span>Créer une Activité</span>
              </a>
            </nav>
            
            <!-- Bottom Log Out Button -->
            <div class="p-6 mt-auto">
                <div class="p-4 rounded-[1.5rem] bg-slate-900 flex items-center justify-between group cursor-pointer transition-all hover:pl-5 hover:bg-black shadow-xl shadow-slate-200">
                    <span class="text-white font-black text-xs ml-2 tracking-tighter uppercase">Quitter</span>
                    <div class="w-9 h-9 rounded-2xl bg-white/10 text-slate-400 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-all">
                        <mat-icon class="!text-lg">power_settings_new</mat-icon>
                    </div>
                </div>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content class="!bg-slate-50">
          <div class="h-full overflow-y-auto page-content-container">
             <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .sidebar-texture {
      background-image: radial-gradient(#0d9488 1px, transparent 1px);
      background-size: 32px 32px;
    }
    
    .section-divider {
      display: flex;
      align-items: center;
      padding: 0 1.25rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 0.875rem 1.25rem;
      border-radius: 1.5rem;
      color: #64748b;
      font-weight: 800;
      font-size: 0.875rem;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      cursor: pointer;
      text-decoration: none;
      position: relative;
      margin: 0 0.5rem;
    }

    .nav-item:hover {
      background: #fdf2f8; /* Soft peach tint on hover */
      color: #0f172a;
      transform: translateX(6px) scale(1.02);
    }

    .nav-item-active {
      background: #ffffff !important;
      color: #0f172a !important;
      box-shadow: 0 15px 30px -10px rgba(13, 148, 136, 0.1);
      border: 1px solid #f0fdf4;
      transform: translateX(10px) scale(1.02);
    }

    .nav-icon-box {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 1.15rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .nav-icon-box mat-icon {
      font-size: 1.35rem;
      width: 1.35rem;
      height: 1.35rem;
      font-variation-settings: 'FILL' 1;
    }

    /* Floating Active Glowing Classes */
    .nav-item-active .active-glow-teal { 
      background: #0d9488 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(13, 148, 136, 0.4) !important;
    }
    .nav-item-active .active-glow-pink { 
      background: #ec4899 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(236, 72, 153, 0.4) !important;
    }
    .nav-item-active .active-glow-amber { 
      background: #d97706 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(217, 119, 6, 0.4) !important;
    }

    .custom-sidebar-nav::-webkit-scrollbar { width: 4px; }
    .custom-sidebar-nav::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
  `]
})
export class OrgLayoutComponent {
  user$: Observable<User | null>;
  currentUrl: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.user$ = this.authService.getCurrentUser();
    // Track route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentUrl = event.url;
    });
    this.currentUrl = this.router.url;
  }

  isProjectsActive(): boolean {
    return this.currentUrl.includes('/management/organisation') && 
           this.currentUrl.includes('view=projects');
  }

  isActivitiesActive(): boolean {
    return this.currentUrl.includes('/management/organisation') && 
           this.currentUrl.includes('view=activities');
  }
}



