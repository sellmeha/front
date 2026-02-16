import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { NotificationBellComponent } from '../../../../components/notification-bell/notification-bell.component';

@Component({
  selector: 'app-admin-layout',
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
    <div class="admin-container">
      <!-- High-End Glass Toolbar -->
      <mat-toolbar class="!z-10 !bg-white/80 !backdrop-blur-xl !text-slate-800 !shadow-sm border-b border-slate-100 relative">
        <button mat-icon-button (click)="sidenav.toggle()" class="!text-teal-600 hover:!bg-teal-50 transition-colors">
          <mat-icon>menu</mat-icon>
        </button>
        <div class="flex items-center gap-3 ml-2 group cursor-pointer">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white font-black text-xl shadow-teal-100 shadow-xl transform group-hover:rotate-0 transition-transform -rotate-3 uppercase tracking-tighter">
            A
          </div>
          <span class="font-black text-xl tracking-tighter text-slate-800">Awon <span class="text-teal-600">Admin</span></span>
        </div>
        <span class="spacer"></span>
        <app-notification-bell></app-notification-bell>
      </mat-toolbar>

      <mat-sidenav-container class="admin-sidenav-container">
        <mat-sidenav #sidenav mode="side" opened class="!w-[300px] !bg-white !border-r !border-slate-100 relative">
          <!-- Ambient Particle Texture -->
          <div class="absolute inset-0 sidebar-texture opacity-[0.03] pointer-events-none"></div>

          <div class="relative z-10 flex flex-col h-full">
            <div class="p-6">
              <div class="p-5 rounded-[2rem] bg-gradient-to-br from-teal-500/[0.04] to-transparent border border-teal-50 flex items-center gap-4 transition-all hover:bg-white hover:shadow-xl hover:shadow-teal-500/5 group">
                <div class="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-teal-600 shadow-xl shadow-teal-100/50 group-hover:scale-110 transition-transform">
                  <mat-icon class="!text-2xl">verified_user</mat-icon>
                </div>
                <div class="overflow-hidden">
                  <p class="text-[9px] font-black text-teal-500 uppercase tracking-[0.25em] mb-1">Système</p>
                  <p class="text-sm font-black text-slate-800 tracking-tight">Espace Admin</p>
                </div>
              </div>
            </div>

            <nav class="flex-1 px-5 space-y-1.5 overflow-y-auto pb-8 custom-sidebar-nav">
              <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="admin-nav-active" #rlaAdminDash="routerLinkActive" class="admin-nav-item group">
                <div class="admin-nav-icon-box bg-teal-50 text-teal-600 active-glow-teal group-hover:scale-110 transition-transform">
                   <mat-icon>insights</mat-icon>
                </div>
                <span class="font-black text-slate-600 group-hover:text-slate-900 transition-colors">Supervision</span>
              </a>
              
              <div class="admin-section-divider mt-8 mb-4">
                <div class="h-4 w-1 bg-teal-400 rounded-full mr-3 shadow-teal-200 shadow-sm"></div>
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Communauté</span>
              </div>

              <a mat-list-item routerLink="/admin/donateur-users" routerLinkActive="admin-nav-active" class="admin-nav-item group">
                <div class="admin-nav-icon-box bg-teal-50 text-teal-600 active-glow-teal group-hover:scale-110 transition-transform">
                   <mat-icon>favorite</mat-icon>
                </div>
                <span class="font-black text-slate-600 group-hover:text-slate-900 transition-colors">Donateurs</span>
              </a>
              <a mat-list-item routerLink="/admin/organisateur-users" routerLinkActive="admin-nav-active" class="admin-nav-item group">
                <div class="admin-nav-icon-box bg-pink-50 text-pink-600 active-glow-pink group-hover:scale-110 transition-transform">
                   <mat-icon>stars</mat-icon>
                </div>
                <span class="font-black text-slate-600 group-hover:text-slate-900 transition-colors">Organisateurs</span>
              </a>

              <div class="admin-section-divider mt-8 mb-4">
                <div class="h-4 w-1 bg-teal-400 rounded-full mr-3 shadow-teal-200 shadow-sm"></div>
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Structuration</span>
              </div>

              <a mat-list-item routerLink="/admin/organisations" routerLinkActive="admin-nav-active" class="admin-nav-item group">
                <div class="admin-nav-icon-box bg-teal-50 text-teal-600 active-glow-teal group-hover:scale-110 transition-transform">
                   <mat-icon>corporate_fare</mat-icon>
                </div>
                <span class="font-black text-slate-600 group-hover:text-slate-900 transition-colors">Organisations</span>
              </a>

              <a mat-list-item routerLink="/admin/secteurs" routerLinkActive="admin-nav-active" class="admin-nav-item group">
                <div class="admin-nav-icon-box bg-emerald-50 text-emerald-600 active-glow-emerald group-hover:scale-110 transition-transform">
                   <mat-icon>category</mat-icon>
                </div>
                <span class="font-black text-slate-600 group-hover:text-slate-900 transition-colors">Secteurs</span>
              </a>

            </nav>

            <!-- Compact Log Out Area -->
            <div class="p-6 mt-auto">
                <div class="p-3.5 rounded-[1.25rem] bg-slate-900 flex items-center justify-between group cursor-pointer transition-all hover:pl-5 hover:bg-black shadow-lg shadow-slate-200">
                    <span class="text-white font-black text-xs ml-2 tracking-tighter uppercase">Quitter</span>
                    <div class="w-8 h-8 rounded-xl bg-white/10 text-slate-300 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-all">
                        <mat-icon class="!text-sm">power_settings_new</mat-icon>
                    </div>
                </div>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content class="admin-content !bg-slate-50">
          <div class="h-full overflow-y-auto page-transition-layer">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .admin-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: #fdf2f8; /* Soft Peach tint */
    }
    
    .sidebar-texture {
      background-image: radial-gradient(#0d9488 1px, transparent 1px);
      background-size: 32px 32px;
    }

    .admin-section-divider {
      display: flex;
      align-items: center;
      padding: 0 1.25rem;
    }

    .admin-nav-item {
      display: flex;
      align-items: center;
      padding: 0.75rem 1.25rem;
      border-radius: 1.5rem !important;
      color: #64748b;
      margin: 0.25rem 0.5rem !important;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      cursor: pointer;
      text-decoration: none;
      position: relative;
    }

    .admin-nav-item:hover {
      background: #fdf2f8 !important;
      transform: translateX(6px) scale(1.02);
    }

    .admin-nav-active {
      background: #ffffff !important;
      box-shadow: 0 15px 30px -10px rgba(13, 148, 136, 0.1);
      border: 1px solid #f0fdf4;
      transform: translateX(10px) scale(1.02);
    }

    .admin-nav-icon-box {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 1.15rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1.25rem;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .admin-nav-icon-box mat-icon {
      font-size: 1.35rem;
      width: 1.35rem;
      height: 1.35rem;
      font-variation-settings: 'FILL' 1;
    }

    /* Vibrant Active States for Admin */
    .admin-nav-active .active-glow-teal { 
      background: #0d9488 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(13, 148, 136, 0.4) !important;
    }
    .admin-nav-active .active-glow-pink { 
      background: #ec4899 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(236, 72, 153, 0.4) !important;
    }

    /* Typography Polish */
    ::ng-deep .admin-nav-item .mat-mdc-list-item-title {
        font-weight: 900 !important;
        font-size: 0.825rem !important;
        letter-spacing: -0.01em !important;
    }

    .custom-sidebar-nav::-webkit-scrollbar { width: 4px; }
    .custom-sidebar-nav::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }

    .spacer { flex: 1 1 auto; }
  `]
})
export class AdminLayoutComponent { }
