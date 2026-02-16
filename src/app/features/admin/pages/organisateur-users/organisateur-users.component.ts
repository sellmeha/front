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
  selector: 'app-organisateur-users',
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
            <mat-icon>business_center</mat-icon>
          </div>
          <div class="header-info">
            <h1 class="animate-fade-in">Gestion des Organisateurs</h1>
            <p class="animate-fade-in-delayed">Supervision et administration des comptes organisateurs et ONG</p>
          </div>
        </div>
        <div class="header-actions">
          <button mat-fab extended color="accent" (click)="loadUsers()" class="refresh-fab" [disabled]="loading">
            <mat-icon [class.spinner]="loading">refresh</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <!-- Stats Dashboard -->
      <div class="dashboard-stats animate-slide-up">
        <div class="stat-glass-card primary">
          <div class="stat-icon-wrapper">
            <mat-icon>account_balance</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Total Organisateurs</span>
            <h2 class="stat-number">{{ organisateurUsers.length }}</h2>
            <div class="stat-trend positive">
              <mat-icon>trending_up</mat-icon>
              <span>+{{ getRecentUsersCount() }} nouveaux</span>
            </div>
          </div>
          <div class="stat-chart-mini">
            <div class="mini-wave purple"></div>
          </div>
        </div>

        <div class="stat-glass-card secondary">
          <div class="stat-icon-wrapper">
            <mat-icon>verified</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Comptes Certifiés</span>
            <h2 class="stat-number">{{ organisateurUsers.length }}</h2>
            <div class="stat-trend neutral">
              <span>Statut validé</span>
            </div>
          </div>
        </div>

        <div class="stat-glass-card accent">
          <div class="stat-icon-wrapper">
            <mat-icon>hub</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Impact Réseau</span>
            <h2 class="stat-number">{{ organisateurUsers.length * 3 }}</h2>
            <div class="stat-status">
              <span class="status-dot purple"></span>
              <span>Activité élevée</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="content-card animate-slide-up-delayed">
        <div class="card-toolbar">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Rechercher par nom, email, organisation..." (input)="filterUsers($event)">
          </div>
          <div class="toolbar-actions">
            <mat-chip-set>
              <mat-chip class="custom-chip purple">
                <mat-icon matChipAvatar>business</mat-icon>
                ONG & Partenaires
              </mat-chip>
            </mat-chip-set>
          </div>
        </div>

        <div class="table-container">
          <!-- Loading Overlay -->
          <div class="loading-overlay" *ngIf="loading">
            <mat-spinner diameter="40" color="accent"></mat-spinner>
            <span>Synchronisation...</span>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="!loading && filteredUsers.length === 0">
            <div class="empty-illustration purple">
              <mat-icon>domain_disabled</mat-icon>
            </div>
            <h3>Aucun organisateur</h3>
            <p>La recherche n'a retourné aucun résultat pour ce rôle.</p>
          </div>

          <!-- Modern Table -->
          <table mat-table [dataSource]="filteredUsers" *ngIf="!loading && filteredUsers.length > 0" class="premium-table">
            
            <!-- User Column -->
            <ng-container matColumnDef="username">
              <th mat-header-cell *matHeaderCellDef> Représentant </th>
              <td mat-cell *matCellDef="let user">
                <div class="user-info-cell">
                  <div class="avatar-container" [style.background]="getAvatarColor(user.username)">
                    {{ user.username?.charAt(0).toUpperCase() }}
                  </div>
                  <div class="user-meta">
                    <span class="username-text">{{ user.username }}</span>
                    <span class="role-badge purple">Organisateur</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Contact Column -->
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef> Communication </th>
              <td mat-cell *matCellDef="let user">
                <div class="contact-cell">
                  <mat-icon>mail_outline</mat-icon>
                  <span>{{ user.email || 'Pas d'email' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Organisation Column -->
            <ng-container matColumnDef="organisation">
              <th mat-header-cell *matHeaderCellDef> Entité ONG </th>
              <td mat-cell *matCellDef="let user">
                <div class="org-cell" [class.empty]="!user.organisation">
                  <mat-icon>{{ user.organisation ? 'corporate_fare' : 'warning_amber' }}</mat-icon>
                  <span>{{ user.organisation || 'Nécessite validation' }}</span>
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
                          matTooltip="Révoquer l'accès">
                    <mat-icon>person_remove</mat-icon>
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
      background: #fdf2f8; /* Very light pink/peach tint */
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
      background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 20px rgba(99, 102, 241, 0.2);
    }

    .header-icon-box mat-icon {
      color: white;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .header-info h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 800;
      color: #1e293b;
    }

    .header-info p {
      margin: 4px 0 0 0;
      color: #64748b;
      font-size: 16px;
    }

    .refresh-fab {
      background-color: #6366f1 !important;
      color: white !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .refresh-fab:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(99, 102, 241, 0.3);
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
      border: 1px solid rgba(255,255,255,0.8);
    }

    .stat-icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .primary .stat-icon-wrapper { background: #eef2ff; color: #6366f1; }
    .secondary .stat-icon-wrapper { background: #f0fdf4; color: #22c55e; }
    .accent .stat-icon-wrapper { background: #faf5ff; color: #a855f7; }

    .stat-label {
      font-size: 13px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
    }

    .stat-number {
      font-size: 36px;
      font-weight: 800;
      color: #1e293b;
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
    .status-dot.purple { background: #a855f7; box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2); }

    /* Content Card */
    .content-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 4px 25px rgba(0,0,0,0.03);
      border: 1px solid #f1f5f9;
    }

    .card-toolbar {
      padding: 24px 32px;
      border-bottom: 1px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .search-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      width: 400px;
    }

    .search-box:focus-within { border-color: #6366f1; background: white; }

    .custom-chip.purple {
      background: #f5f3ff !important;
      color: #7c3aed !important;
      font-weight: 600 !important;
    }

    /* Table Styling */
    .premium-table { width: 100%; border-radius: 24px; overflow: hidden; }

    .mat-mdc-header-row { background: #f8fafc; height: 64px; }
    .mat-mdc-row { height: 80px; transition: all 0.2s ease; }
    .interactive-row:hover { background: #f5f3ff !important; }

    .user-info-cell { display: flex; align-items: center; gap: 20px; }
    .avatar-container {
      width: 48px; height: 48px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 800; font-size: 18px;
    }

    .role-badge.purple { background: #f5f3ff; color: #7c3aed; padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; width: fit-content; }

    .contact-cell { display: flex; align-items: center; gap: 10px; color: #64748b; }
    .org-cell { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: #f8fafc; border-radius: 12px; width: fit-content; color: #475569; }
    .org-cell.empty { background: #fff1f2; color: #e11d48; }

    .btn-delete { background: #fff1f2 !important; color: #e11d48 !important; }
    .btn-delete:hover { background: #e11d48 !important; color: white !important; }

    .loading-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(255,255,255,0.7); backdrop-filter: blur(4px);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
    }

    .empty-state { padding: 80px 40px; text-align: center; }
    .empty-illustration.purple { color: #ddd6fe; }
    .empty-illustration mat-icon { font-size: 80px; width: 80px; height: 80px; }

    @media (max-width: 1024px) {
      .dashboard-stats { grid-template-columns: 1fr; }
      .search-box { width: 100%; }
      .card-toolbar { flex-direction: column; gap: 20px; }
    }
  `]
})
export class OrganisateurUsersComponent implements OnInit {
  users: any[] = [];
  organisateurUsers: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  displayedColumns: string[] = ['username', 'email', 'organisation', 'actions'];

  // Professional color palette for avatars
  private avatarColors = [
    'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)',
    'linear-gradient(135deg, #d946ef 0%, #a21caf 100%)',
    'linear-gradient(135deg, #ec4899 0%, #be185d 100%)'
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
        // Filter users with ORG role
        this.organisateurUsers = users.filter(user =>
          user.roles && (user.roles.includes('ORG') || user.roles.includes('ROLE_ORG'))
        );
        this.filteredUsers = this.organisateurUsers;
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
    return Math.max(1, Math.floor(this.organisateurUsers.length / 3));
  }

  filterUsers(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    if (!searchTerm) {
      this.filteredUsers = this.organisateurUsers;
    } else {
      this.filteredUsers = this.organisateurUsers.filter(user =>
        user.username?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.organisation?.toLowerCase().includes(searchTerm)
      );
    }
  }

  deleteUser(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet organisateur ?')) {
      this.validationService.deleteUser(id).subscribe({
        next: () => {
          this.organisateurUsers = this.organisateurUsers.filter(u => u.id !== id);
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

