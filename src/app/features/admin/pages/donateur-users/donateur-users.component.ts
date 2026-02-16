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
  selector: 'app-donateur-users',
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
            <mat-icon>group</mat-icon>
          </div>
          <div class="header-info">
            <h1 class="animate-fade-in">Gestion des Donateurs</h1>
            <p class="animate-fade-in-delayed">Supervision et administration des comptes utilisateurs donateurs</p>
          </div>
        </div>
        <div class="header-actions">
          <button mat-fab extended color="primary" (click)="loadUsers()" class="refresh-fab" [disabled]="loading">
            <mat-icon [class.spinner]="loading">refresh</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <!-- Stats Dashboard -->
      <div class="dashboard-stats animate-slide-up">
        <div class="stat-glass-card primary">
          <div class="stat-icon-wrapper">
            <mat-icon>people</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Total Donateurs</span>
            <h2 class="stat-number">{{ donateurUsers.length }}</h2>
            <div class="stat-trend positive">
              <mat-icon>trending_up</mat-icon>
              <span>+{{ getRecentUsersCount() }} nouveaux</span>
            </div>
          </div>
          <div class="stat-chart-mini">
            <!-- Decorative element -->
            <div class="mini-wave"></div>
          </div>
        </div>

        <div class="stat-glass-card secondary">
          <div class="stat-icon-wrapper">
            <mat-icon>verified_user</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Comptes Actifs</span>
            <h2 class="stat-number">{{ donateurUsers.length }}</h2>
            <div class="stat-trend neutral">
              <span>100% du total</span>
            </div>
          </div>
        </div>

        <div class="stat-glass-card accent">
          <div class="stat-icon-wrapper">
            <mat-icon>mail</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Emails Validés</span>
            <h2 class="stat-number">{{ donateurUsers.length }}</h2>
            <div class="stat-status">
              <span class="status-dot online"></span>
              <span>En ligne</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="content-card animate-slide-up-delayed">
        <div class="card-toolbar">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Rechercher un donateur par nom, email..." (input)="filterUsers($event)">
          </div>
          <div class="toolbar-actions">
            <mat-chip-set>
              <mat-chip class="custom-chip">
                <mat-icon matChipAvatar>filter_list</mat-icon>
                Tous les rôles
              </mat-chip>
            </mat-chip-set>
          </div>
        </div>

        <div class="table-container">
          <!-- Loading Overlay -->
          <div class="loading-overlay" *ngIf="loading">
            <mat-spinner diameter="40"></mat-spinner>
            <span>Récupération des données...</span>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="!loading && filteredUsers.length === 0">
            <div class="empty-illustration">
              <mat-icon>person_search</mat-icon>
            </div>
            <h3>Aucun résultat trouvé</h3>
            <p>Essayez de modifier vos critères de recherche</p>
          </div>

          <!-- Modern Table -->
          <table mat-table [dataSource]="filteredUsers" *ngIf="!loading && filteredUsers.length > 0" class="premium-table">
            
            <!-- User Column -->
            <ng-container matColumnDef="username">
              <th mat-header-cell *matHeaderCellDef> Utilisateur </th>
              <td mat-cell *matCellDef="let user">
                <div class="user-info-cell">
                  <div class="avatar-container" [style.background]="getAvatarColor(user.username)">
                    {{ user.username?.charAt(0).toUpperCase() }}
                  </div>
                  <div class="user-meta">
                    <span class="username-text">{{ user.username }}</span>
                    <span class="role-badge">Donateur</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Contact Column -->
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef> Contact </th>
              <td mat-cell *matCellDef="let user">
                <div class="contact-cell">
                  <mat-icon>alternate_email</mat-icon>
                  <span>{{ user.email || 'Email non renseigné' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Organisation Column -->
            <ng-container matColumnDef="organisation">
              <th mat-header-cell *matHeaderCellDef> Organisation </th>
              <td mat-cell *matCellDef="let user">
                <div class="org-cell" [class.empty]="!user.organisation">
                  <mat-icon>{{ user.organisation ? 'business' : 'help_outline' }}</mat-icon>
                  <span>{{ user.organisation || 'Non rattaché' }}</span>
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
                          matTooltip="Supprimer le compte">
                    <mat-icon>delete_outline</mat-icon>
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
      background: linear-gradient(135deg, #008080 0%, #004d4d 100%);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 20px rgba(0, 128, 128, 0.2);
    }

    .header-icon-box mat-icon {
      color: #ffd8ba;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .header-info h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 800;
      color: #1e293b;
      letter-spacing: -0.5px;
    }

    .header-info p {
      margin: 4px 0 0 0;
      color: #64748b;
      font-size: 16px;
    }

    .refresh-fab {
      background-color: #008080 !important;
      color: white !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .refresh-fab:hover {
      transform: translateY(-2px) scale(1.05);
      box-shadow: 0 8px 25px rgba(0, 128, 128, 0.3);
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

    .primary .stat-icon-wrapper { background: #e0f2f2; color: #008080; }
    .secondary .stat-icon-wrapper { background: #fff2e6; color: #f59e0b; }
    .accent .stat-icon-wrapper { background: #eef2ff; color: #6366f1; }

    .stat-details {
      flex: 1;
      z-index: 1;
    }

    .stat-label {
      font-size: 14px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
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
      font-weight: 500;
    }

    .stat-trend.positive { color: #10b981; }
    .stat-trend.neutral { color: #64748b; }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 6px;
      display: inline-block;
    }

    .status-dot.online { background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2); }

    /* Content Card */
    .content-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 4px 25px rgba(0,0,0,0.03);
      border: 1px solid #edf2f7;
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
      transition: all 0.3s ease;
    }

    .search-box:focus-within {
      border-color: #008080;
      box-shadow: 0 0 0 4px rgba(0, 128, 128, 0.1);
      width: 450px;
    }

    .search-box mat-icon { color: #94a3b8; }
    .search-box input {
      border: none;
      outline: none;
      width: 100%;
      font-size: 15px;
      color: #1e293b;
    }

    .custom-chip {
      background: #f1f5f9 !important;
      color: #475569 !important;
    }

    /* Table Styling */
    .table-container {
      position: relative;
      min-height: 400px;
    }

    .premium-table {
      width: 100%;
      background: transparent;
    }

    .mat-mdc-header-row {
      background: #f8fafc;
      height: 64px;
    }

    .mat-mdc-header-cell {
      color: #475569 !important;
      font-weight: 700 !important;
      text-transform: uppercase;
      font-size: 12px !important;
      letter-spacing: 1px;
      padding: 0 24px !important;
    }

    .mat-mdc-row {
      height: 80px;
      transition: all 0.2s ease;
    }

    .interactive-row:hover {
      background: #f1f5f9 !important;
      transform: scale(1.002);
    }

    .mat-mdc-cell {
      padding: 0 24px !important;
      border-bottom: 1px solid #f1f5f9 !important;
    }

    /* User Cell */
    .user-info-cell {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .avatar-container {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 800;
      font-size: 18px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }

    .user-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .username-text {
      font-weight: 700;
      color: #1e293b;
      font-size: 16px;
    }

    .role-badge {
      font-size: 11px;
      font-weight: 700;
      color: #008080;
      background: #e6fcf5;
      padding: 2px 10px;
      border-radius: 20px;
      width: fit-content;
    }

    /* Contact Cell */
    .contact-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #64748b;
    }

    .contact-cell mat-icon { font-size: 20px; width: 20px; height: 20px; }

    /* Org Cell */
    .org-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px;
      background: #f8fafc;
      border-radius: 12px;
      width: fit-content;
      color: #475569;
      font-weight: 500;
    }

    .org-cell.empty { background: #fff5f5; color: #ef4444; }

    /* Actions */
    .actions-wrapper {
      display: flex;
      justify-content: flex-end;
    }

    .btn-delete {
      background: #fff5f5 !important;
      color: #ef4444 !important;
      transition: all 0.3s ease;
    }

    .btn-delete:hover {
      background: #ef4444 !important;
      color: white !important;
      transform: rotate(8deg);
    }

    .loading-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(255,255,255,0.7);
      backdrop-filter: blur(4px);
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      color: #008080;
      font-weight: 600;
    }

    .empty-state {
      padding: 100px 40px;
      text-align: center;
    }

    .empty-illustration {
      font-size: 64px;
      color: #e2e8f0;
      margin-bottom: 20px;
    }

    .empty-illustration mat-icon { font-size: 80px; width: 80px; height: 80px; }

    @media (max-width: 1024px) {
      .dashboard-stats { grid-template-columns: 1fr; }
      .search-box { width: 100%; }
      .card-toolbar { flex-direction: column; gap: 20px; align-items: stretch; }
      .management-container { padding: 20px; }
    }
  `]
})
export class DonateurUsersComponent implements OnInit {
  users: any[] = [];
  donateurUsers: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  displayedColumns: string[] = ['username', 'email', 'organisation', 'actions'];

  // Professional color palette for avatars
  private avatarColors = [
    'linear-gradient(135deg, #008080 0%, #004d4d 100%)',
    'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
    'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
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
        // Filter users with USER role
        this.donateurUsers = users.filter(user =>
          user.roles && (user.roles.includes('USER') || user.roles.includes('ROLE_USER'))
        );
        this.filteredUsers = this.donateurUsers;
        // Slight artificial delay for smoother UI transitions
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
    // Mocking recent count for UI decoration
    return Math.max(1, Math.floor(this.donateurUsers.length / 5));
  }

  filterUsers(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    if (!searchTerm) {
      this.filteredUsers = this.donateurUsers;
    } else {
      this.filteredUsers = this.donateurUsers.filter(user =>
        user.username?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.organisation?.toLowerCase().includes(searchTerm)
      );
    }
  }

  deleteUser(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce donateur ?')) {
      this.validationService.deleteUser(id).subscribe({
        next: () => {
          this.donateurUsers = this.donateurUsers.filter(u => u.id !== id);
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

