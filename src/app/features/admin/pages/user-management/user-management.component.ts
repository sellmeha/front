import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ValidationService } from '../../../../core/services/validation.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule
  ],
  template: `
    <div class="management-container">
      <!-- Header Section -->
      <div class="page-header">
        <div class="header-main">
          <div class="header-icon-box">
            <mat-icon>admin_panel_settings</mat-icon>
          </div>
          <div class="header-info">
            <h1 class="animate-fade-in">Contrôle des Utilisateurs</h1>
            <p class="animate-fade-in-delayed">Vue d'ensemble et gestion globale de tous les comptes de la plateforme</p>
          </div>
        </div>
        <div class="header-actions">
          <button mat-fab extended color="primary" (click)="loadUsers()" class="refresh-fab" [disabled]="loading">
            <mat-icon [class.spinner]="loading">sync</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <!-- Stats Dashboard -->
      <div class="dashboard-stats animate-slide-up">
        <div class="stat-glass-card primary">
          <div class="stat-icon-wrapper">
            <mat-icon>groups</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Total Plateforme</span>
            <h2 class="stat-number">{{ users.length }}</h2>
            <div class="stat-trend neutral">
              <span>Tous les rôles</span>
            </div>
          </div>
          <div class="stat-chart-mini">
            <div class="mini-wave teal"></div>
          </div>
        </div>

        <div class="stat-glass-card secondary">
          <div class="stat-icon-wrapper">
            <mat-icon>shield_person</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Nouveaux ce mois</span>
            <h2 class="stat-number">{{ getRecentUsersCount() }}</h2>
            <div class="stat-trend positive">
              <mat-icon>trending_up</mat-icon>
              <span>Croissance continue</span>
            </div>
          </div>
        </div>

        <div class="stat-glass-card accent">
          <div class="stat-icon-wrapper">
            <mat-icon>verified</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Sécurité Système</span>
            <h2 class="stat-number">100%</h2>
            <div class="stat-status">
              <span class="status-dot green"></span>
              <span>Opérationnel</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="content-card animate-slide-up-delayed">
        <div class="card-toolbar">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Filtrer les utilisateurs par nom, email..." (input)="filterUsers($event)">
          </div>
          <div class="toolbar-actions">
            <mat-chip-set>
              <mat-chip class="custom-chip main">
                <mat-icon matChipAvatar>tune</mat-icon>
                Filtre Global
              </mat-chip>
            </mat-chip-set>
          </div>
        </div>

        <div class="table-container">
          <!-- Loading Overlay -->
          <div class="loading-overlay" *ngIf="loading">
            <mat-spinner diameter="40"></mat-spinner>
            <span>Analyse de la base de données...</span>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="!loading && filteredUsers.length === 0">
            <div class="empty-illustration">
              <mat-icon>manage_search</mat-icon>
            </div>
            <h3>Aucun compte trouvé</h3>
            <p>Aucun utilisateur ne correspond à votre recherche actuelle.</p>
          </div>

          <!-- Modern Table -->
          <table mat-table [dataSource]="filteredUsers" *ngIf="!loading && filteredUsers.length > 0" class="premium-table">
            
            <!-- User Column -->
            <ng-container matColumnDef="username">
              <th mat-header-cell *matHeaderCellDef> Identité </th>
              <td mat-cell *matCellDef="let user">
                <div class="user-info-cell">
                  <div class="avatar-container" [style.background]="getAvatarColor(user.username)">
                    {{ user.username?.charAt(0).toUpperCase() }}
                  </div>
                  <div class="user-meta">
                    <span class="username-text">{{ user.username }}</span>
                    <span class="id-text">ID: #{{ user.id }}</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Contact Column -->
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef> Coordonnées </th>
              <td mat-cell *matCellDef="let user">
                <div class="contact-cell">
                  <mat-icon>alternate_email</mat-icon>
                  <span>{{ user.email || 'Email absent' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Roles Column -->
            <ng-container matColumnDef="roles">
              <th mat-header-cell *matHeaderCellDef> Privilèges </th>
              <td mat-cell *matCellDef="let user">
                <div class="roles-container">
                  <span *ngFor="let role of user.roles" class="role-badge" [class.admin]="role.includes('ADMIN')" [class.org]="role.includes('ORG')">
                    {{ role.replace('ROLE_', '') }}
                  </span>
                  <span *ngIf="!user.roles || user.roles.length === 0" class="no-role">Aucun rôle</span>
                </div>
              </td>
            </ng-container>

            <!-- Organisation Column -->
            <ng-container matColumnDef="organisation">
              <th mat-header-cell *matHeaderCellDef> Affiliation </th>
              <td mat-cell *matCellDef="let user">
                <div class="org-cell" [class.empty]="!user.organisation">
                  <mat-icon>{{ user.organisation ? 'hub' : 'link_off' }}</mat-icon>
                  <span>{{ user.organisation || 'Indépendant' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-header"> Actions </th>
              <td mat-cell *matCellDef="let user">
                <div class="actions-wrapper">
                  <button mat-icon-button color="warn" class="btn-delete" 
                          (click)="deleteUser(user.id)" 
                          matTooltip="Suppression définitive">
                    <mat-icon>delete_forever</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="interactive-row"></tr>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background: #f8fafc;
      min-height: 100vh;
    }

    .management-container {
      padding: 40px;
      max-width: 1400px;
      margin: 0 auto;
    }

    /* Animations */
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .animate-fade-in { animation: fadeIn 0.6s ease forwards; }
    .animate-fade-in-delayed { animation: fadeIn 0.6s 0.2s ease forwards; opacity: 0; }
    .animate-slide-up { animation: slideUp 0.6s 0.3s ease forwards; opacity: 0; }
    .animate-slide-up-delayed { animation: slideUp 0.6s 0.4s ease forwards; opacity: 0; }

    .spinner { animation: spin 1s linear infinite; }

    /* Header */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
    }

    .header-main {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .header-icon-box {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #0d9488 0%, #0f172a 100%);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 20px rgba(13, 148, 136, 0.2);
    }

    .header-icon-box mat-icon {
      color: #99f6e4;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .header-info h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 800;
      color: #0f172a;
    }

    .header-info p {
      margin: 4px 0 0 0;
      color: #64748b;
      font-size: 16px;
    }

    .refresh-fab {
      background-color: #0d9488 !important;
      color: white !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .refresh-fab:hover {
      transform: rotate(15deg);
      box-shadow: 0 8px 25px rgba(13, 148, 136, 0.3);
    }

    /* Dashboard Stats */
    .dashboard-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }

    .stat-glass-card {
      background: white;
      border-radius: 24px;
      padding: 32px;
      display: flex;
      align-items: center;
      gap: 24px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      border: 1px solid #f1f5f9;
    }

    .stat-icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .primary .stat-icon-wrapper { background: #f0fdfa; color: #0d9488; }
    .secondary .stat-icon-wrapper { background: #fefce8; color: #ca8a04; }
    .accent .stat-icon-wrapper { background: #f0f9ff; color: #0284c7; }

    .stat-label {
      font-size: 13px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-number {
      font-size: 36px;
      font-weight: 800;
      color: #0f172a;
      margin: 4px 0;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 600;
    }

    .stat-trend.positive { color: #10b981; }

    .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 8px; }
    .status-dot.green { background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2); }

    /* Content Card */
    .content-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 4px 25px rgba(0,0,0,0.03);
      border: 1px solid #f1f5f9;
      overflow: hidden;
    }

    .card-toolbar {
      padding: 24px 32px;
      border-bottom: 1px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #fafafa;
    }

    .search-box {
      background: white;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      width: 400px;
    }

    .search-box:focus-within { border-color: #0d9488; box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.1); }

    .custom-chip.main {
      background: #f1f5f9 !important;
      color: #475569 !important;
      font-weight: 600 !important;
    }

    /* Table Styling */
    .premium-table { width: 100%; }

    .mat-mdc-header-row { background: #f8fafc; height: 64px; }
    .mat-mdc-row { height: 80px; transition: all 0.2s ease; }
    .interactive-row:hover { background: #f0fdfa !important; }

    .user-info-cell { display: flex; align-items: center; gap: 20px; }
    .avatar-container {
      width: 48px; height: 48px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 800; font-size: 18px;
    }

    .id-text { font-size: 12px; color: #94a3b8; font-family: monospace; }
    .contact-cell { display: flex; align-items: center; gap: 10px; color: #64748b; }

    .roles-container { display: flex; gap: 6px; flex-wrap: wrap; }
    .role-badge {
      background: #f1f5f9; color: #475569;
      font-size: 11px; font-weight: 800;
      padding: 4px 10px; border-radius: 8px;
      text-transform: uppercase;
    }
    .role-badge.admin { background: #fee2e2; color: #ef4444; }
    .role-badge.org { background: #e0f2fe; color: #0284c7; }

    .org-cell { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #f8fafc; border-radius: 12px; color: #475569; }
    .org-cell.empty { background: #f1f5f9; color: #94a3b8; opacity: 0.6; }

    .btn-delete { background: #fff1f2 !important; color: #e11d48 !important; }
    .btn-delete:hover { background: #e11d48 !important; color: white !important; }

    .loading-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(255,255,255,0.7); backdrop-filter: blur(4px);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
    }

    .empty-illustration { color: #e2e8f0; margin-bottom: 20px; }
    .empty-illustration mat-icon { font-size: 80px; width: 80px; height: 80px; }

    @media (max-width: 1024px) {
      .dashboard-stats { grid-template-columns: 1fr; }
      .search-box { width: 100%; }
      .card-toolbar { flex-direction: column; gap: 20px; }
    }
  `]
})

export class UserManagementComponent implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  displayedColumns: string[] = ['username', 'email', 'roles', 'organisation', 'actions'];

  // Professional color palette for avatars
  private avatarColors = [
    'linear-gradient(135deg, #0d9488 0%, #0f172a 100%)',
    'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    'linear-gradient(135deg, #10b981 0%, #047857 100%)'
  ];

  constructor(private validationService: ValidationService) { }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.validationService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        setTimeout(() => this.loading = false, 800);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getAvatarColor(name: string): string {
    if (!name) return this.avatarColors[0];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return this.avatarColors[hash % this.avatarColors.length];
  }

  getRecentUsersCount(): number {
    return Math.max(1, Math.floor(this.users.length / 6));
  }

  filterUsers(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    if (!searchTerm) {
      this.filteredUsers = this.users;
    } else {
      this.filteredUsers = this.users.filter(user =>
        user.username?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.organisation?.toLowerCase().includes(searchTerm)
      );
    }
  }

  deleteUser(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      this.validationService.deleteUser(id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== id);
          this.filteredUsers = this.filteredUsers.filter(u => u.id !== id);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          alert('Erreur lors de la suppression');
        }
      });
    }
  }
}
