import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DatePipe } from '@angular/common';
import { ValidationService } from '../../../../core/services/validation.service';

@Component({
  selector: 'app-organisation-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule,
    DatePipe
  ],
  template: `
    <div class="management-container">
      <!-- Header Section -->
      <div class="page-header">
        <div class="header-main">
          <div class="header-icon-box">
            <mat-icon>business</mat-icon>
          </div>
          <div class="header-info">
            <h1 class="animate-fade-in">Annuaire des Organisations</h1>
            <p class="animate-fade-in-delayed">Administration et certification des entités partenaires</p>
          </div>
        </div>
        <div class="header-actions">
          <button mat-fab extended color="accent" (click)="loadOrganisations()" class="refresh-fab" [disabled]="loading">
            <mat-icon [class.spinner]="loading">sync</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <!-- Stats Dashboard -->
      <div class="dashboard-stats animate-slide-up">
        <div class="stat-glass-card primary">
          <div class="stat-icon-wrapper">
            <mat-icon>corporate_fare</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Total Entités</span>
            <h2 class="stat-number">{{ organisations.length }}</h2>
            <div class="stat-trend positive">
              <mat-icon>trending_up</mat-icon>
              <span>Croissance réseau</span>
            </div>
          </div>
          <div class="stat-chart-mini">
            <div class="mini-wave pink"></div>
          </div>
        </div>

        <div class="stat-glass-card secondary">
          <div class="stat-icon-wrapper">
            <mat-icon>verified_user</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">Certifiées</span>
            <h2 class="stat-number">{{ verifiedCount }}</h2>
            <div class="stat-trend positive">
              <mat-icon>check_circle</mat-icon>
              <span>{{ (verifiedCount/organisations.length*100) | number:'1.0-0' }}% du total</span>
            </div>
          </div>
        </div>

        <div class="stat-glass-card accent">
          <div class="stat-icon-wrapper">
            <mat-icon>pending_actions</mat-icon>
          </div>
          <div class="stat-details">
            <span class="stat-label">En Attente</span>
            <h2 class="stat-number">{{ organisations.length - verifiedCount }}</h2>
            <div class="stat-status">
              <span class="status-dot orange"></span>
              <span>À valider</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="content-card animate-slide-up-delayed">
        <div class="card-toolbar">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Rechercher par nom, email, type..." (input)="filterOrganisations($event)">
          </div>
          <div class="toolbar-actions">
            <mat-chip-set>
              <mat-chip class="custom-chip pink">
                <mat-icon matChipAvatar>filter_list</mat-icon>
                Tous les types
              </mat-chip>
            </mat-chip-set>
          </div>
        </div>

        <div class="table-container">
          <!-- Loading Overlay -->
          <div class="loading-overlay" *ngIf="loading">
            <mat-spinner diameter="40" color="accent"></mat-spinner>
            <span>Récupération des données...</span>
          </div>

          <!-- Empty State -->
          <div class="empty-state" *ngIf="!loading && filteredOrganisations.length === 0">
            <div class="empty-illustration pink">
              <mat-icon>domain_disabled</mat-icon>
            </div>
            <h3>Aucune organisation</h3>
            <p>La base de données ne contient aucun résultat pour ce filtre.</p>
          </div>

          <!-- Modern Table -->
          <table mat-table [dataSource]="filteredOrganisations" *ngIf="!loading && filteredOrganisations.length > 0" class="premium-table">
            
            <!-- Nom Column -->
            <ng-container matColumnDef="nom">
              <th mat-header-cell *matHeaderCellDef> Organisation </th>
              <td mat-cell *matCellDef="let org">
                <div class="org-info-cell">
                  <div class="logo-wrapper">
                    <img *ngIf="org.logo" [src]="getLogoUrl(org.logo)" [alt]="org.nom">
                    <mat-icon *ngIf="!org.logo">business</mat-icon>
                  </div>
                  <div class="org-meta">
                    <span class="org-name-text">{{ org.nom }}</span>
                    <span class="org-id">UID: #{{ org.id?.slice(0, 8) }}</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Type Column -->
            <ng-container matColumnDef="typeFichier">
              <th mat-header-cell *matHeaderCellDef> Catégorie </th>
              <td mat-cell *matCellDef="let org">
                <span class="type-badge">{{ org.typeFichier || 'Association' }}</span>
              </td>
            </ng-container>

            <!-- Email Column -->
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef> Contact </th>
              <td mat-cell *matCellDef="let org">
                <div class="contact-item">
                  <mat-icon>alternate_email</mat-icon>
                  <span>{{ org.email || 'Pas de contact' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Created At Column -->
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef> Inscription </th>
              <td mat-cell *matCellDef="let org">
                <div class="date-item">
                  <mat-icon>event</mat-icon>
                  <span>{{ org.createdAt | date:'dd MMM yyyy' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="statut">
              <th mat-header-cell *matHeaderCellDef> État Validation </th>
              <td mat-cell *matCellDef="let org">
                <div class="status-indicator" [class.verified]="org.valide">
                  <mat-icon>{{ org.valide ? 'verified' : 'history' }}</mat-icon>
                  <span>{{ org.valide ? 'Certifiée' : 'En examen' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-header"> Actions </th>
              <td mat-cell *matCellDef="let org">
                <div class="actions-group">
                  <button mat-icon-button class="btn-action pulse" 
                          [class.verified]="org.valide"
                          (click)="toggleStatus(org)"
                          [matTooltip]="org.valide ? 'Suspendre' : 'Certifier'">
                    <mat-icon>{{ org.valide ? 'verified' : 'auto_awesome' }}</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" class="btn-delete" 
                          (click)="deleteOrg(org.id)" 
                          matTooltip="Supprimer">
                    <mat-icon>delete_sweep</mat-icon>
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
      background: #fdf2f8; /* Soft Peach tint */
      min-height: 100vh;
    }

    .management-container {
      padding: 40px;
      max-width: 1400px;
      margin: 0 auto;
    }

    /* Animations */
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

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
      background: linear-gradient(135deg, #ec4899 0%, #be185d 100%);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 20px rgba(236, 72, 153, 0.2);
    }

    .header-icon-box mat-icon { color: white; font-size: 32px; width: 32px; height: 32px; }

    .header-info h1 { margin: 0; font-size: 32px; font-weight: 800; color: #1e293b; }
    .header-info p { margin: 4px 0 0 0; color: #64748b; font-size: 16px; }

    .refresh-fab {
      background-color: #ec4899 !important;
      color: white !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .refresh-fab:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(236, 72, 153, 0.3); }

    /* Stats Dashboard */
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

    .primary .stat-icon-wrapper { background: #fdf2f8; color: #ec4899; }
    .secondary .stat-icon-wrapper { background: #f0fdf4; color: #22c55e; }
    .accent .stat-icon-wrapper { background: #fff7ed; color: #f59e0b; }

    .stat-label { font-size: 13px; font-weight: 700; color: #94a3b8; text-transform: uppercase; }
    .stat-number { font-size: 36px; font-weight: 800; color: #1e293b; margin: 4px 0; }
    .stat-trend { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; }
    .stat-trend.positive { color: #10b981; }

    .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 8px; }
    .status-dot.orange { background: #f59e0b; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2); }

    /* Mini Wave Animation */
    .stat-chart-mini { position: absolute; bottom: 0; left: 0; right: 0; height: 4px; }
    .mini-wave.pink { background: linear-gradient(90deg, transparent, #ec4899, transparent); }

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

    .search-box:focus-within { border-color: #ec4899; box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.05); }

    .custom-chip.pink { background: #fdf2f8 !important; color: #db2777 !important; font-weight: 600 !important; }

    /* Table Styling */
    .premium-table { width: 100%; }
    .mat-mdc-header-row { background: #f8fafc; height: 64px; }
    .mat-mdc-row { height: 90px; transition: all 0.2s ease; }
    .interactive-row:hover { background: #fdf2f8 !important; }

    .org-info-cell { display: flex; align-items: center; gap: 20px; }
    .logo-wrapper {
      width: 52px; height: 52px; border-radius: 15px;
      background: #f1f5f9; display: flex; align-items: center; justify-content: center;
      overflow: hidden; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.05);
    }
    .logo-wrapper img { width: 100%; height: 100%; object-fit: cover; }
    .logo-wrapper mat-icon { color: #94a3b8; font-size: 24px; }

    .org-name-text { font-weight: 800; color: #1e293b; font-size: 15px; display: block; }
    .org-id { font-size: 11px; color: #94a3b8; font-family: monospace; }

    .type-badge {
      background: #f1f5f9; color: #475569; padding: 4px 12px; border-radius: 10px;
      font-size: 12px; font-weight: 700;
    }

    .contact-item, .date-item { display: flex; align-items: center; gap: 10px; color: #64748b; font-size: 13px; }
    .contact-item mat-icon, .date-item mat-icon { font-size: 18px; width: 18px; height: 18px; opacity: 0.6; }

    .status-indicator {
      display: flex; align-items: center; gap: 8px;
      background: #fff7ed; color: #c2410c; padding: 6px 14px; border-radius: 20px;
      width: fit-content; font-size: 12px; font-weight: 800;
    }
    .status-indicator.verified { background: #f0fdf4; color: #15803d; }
    .status-indicator mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .actions-group { display: flex; gap: 8px; }
    .btn-action { background: #f8fafc !important; color: #64748b !important; }
    .btn-action.verified { background: #f0fdf4 !important; color: #22c55e !important; }
    .btn-action:hover { transform: scale(1.1); }
    
    .btn-delete { background: #fff1f2 !important; color: #e11d48 !important; }
    .btn-delete:hover { background: #e11d48 !important; color: white !important; }

    .loading-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(255,255,255,0.7); backdrop-filter: blur(4px);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; z-index: 10;
    }

    .empty-state { padding: 80px 40px; text-align: center; }
    .empty-illustration.pink { color: #fce7f3; }
    .empty-illustration mat-icon { font-size: 80px; width: 80px; height: 80px; }

    @media (max-width: 1024px) {
      .dashboard-stats { grid-template-columns: 1fr; }
      .search-box { width: 100%; }
      .card-toolbar { flex-direction: column; gap: 20px; }
    }
  `]
})
export class OrganisationManagementComponent implements OnInit {
  organisations: any[] = [];
  filteredOrganisations: any[] = [];
  loading = true;
  displayedColumns: string[] = ['nom', 'typeFichier', 'email', 'createdAt', 'statut', 'actions'];

  constructor(private validationService: ValidationService) { }

  ngOnInit() {
    this.loadOrganisations();
  }

  get verifiedCount(): number {
    return this.organisations.filter(org => org.valide).length;
  }

  loadOrganisations() {
    this.loading = true;
    this.validationService.getOrganisations().subscribe({
      next: (orgs) => {
        this.organisations = orgs;
        this.filteredOrganisations = orgs;
        setTimeout(() => this.loading = false, 800);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filterOrganisations(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    if (!searchTerm) {
      this.filteredOrganisations = this.organisations;
    } else {
      this.filteredOrganisations = this.organisations.filter(org =>
        org.nom?.toLowerCase().includes(searchTerm) ||
        org.email?.toLowerCase().includes(searchTerm) ||
        org.typeFichier?.toLowerCase().includes(searchTerm)
      );
    }
  }

  getLogoUrl(logo: string): string {
    if (!logo) return '';
    if (logo.startsWith('http')) return logo;
    return `http://localhost:8088/uploads/logos/${logo}`;
  }

  toggleStatus(org: any) {
    const newStatus = !org.valide;
    const action = newStatus ? 'vérifier' : 'non vérifier';
    const message = `Êtes-vous sûr de vouloir ${action} l'organisation "${org.nom}" ?`;

    if (confirm(message)) {
      this.validationService.updateOrganisationStatus(org.id, newStatus).subscribe({
        next: () => {
          // Update the organisation in both arrays
          org.valide = newStatus;
          const index = this.organisations.findIndex(o => o.id === org.id);
          if (index !== -1) {
            this.organisations[index].valide = newStatus;
          }
          const filteredIndex = this.filteredOrganisations.findIndex(o => o.id === org.id);
          if (filteredIndex !== -1) {
            this.filteredOrganisations[filteredIndex].valide = newStatus;
          }
          console.log(`Statut de l'organisation "${org.nom}" mis à jour: ${newStatus ? 'Vérifiée' : 'Non vérifiée'}`);
        },
        error: (err) => {
          console.error('Erreur lors de la mise à jour du statut:', err);
          alert('Erreur lors de la mise à jour du statut: ' + (err.error?.error || 'Une erreur est survenue'));
        }
      });
    }
  }

  deleteOrg(id: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette organisation ? Tous les utilisateurs liés seront également affectés.')) {
      this.validationService.deleteOrganisation(id).subscribe({
        next: () => {
          this.organisations = this.organisations.filter(o => o.id !== id);
          this.filteredOrganisations = this.filteredOrganisations.filter(o => o.id !== id);
        },
        error: (err) => {
          console.error('Erreur:', err);
          alert('Erreur lors de la suppression: ' + (err.error?.message || 'Impossible de supprimer cette organisation car des utilisateurs y sont liés.'));
        }
      });
    }
  }
}
