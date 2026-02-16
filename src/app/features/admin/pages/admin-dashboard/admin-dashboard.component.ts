import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ValidationService, ValidationRequest } from '../../../../core/services/validation.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
    selector: 'app-admin-dashboard',
    templateUrl: './admin-dashboard.component.html',
    styleUrl: './admin-dashboard.component.css',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule,
        MatTableModule, MatDialogModule, MatProgressSpinnerModule, RouterModule]
})
export class AdminDashboardComponent implements OnInit {
    pendingRequests: ValidationRequest[] = [];
    loading = true;
    stats = {
        pendingCount: 0,
        processedCount: 0,
        totalOrganisations: 0
    };
    displayedColumns: string[] = ['username', 'email', 'organisationNom', 'createdAt', 'certificate', 'actions'];

    constructor(
        private validationService: ValidationService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        console.log('[AdminDashboardComponent] Initialized');
        this.loadPendingRequests();
        this.loadStats();
    }

    loadPendingRequests(): void {
        this.loading = true;
        this.validationService.getPendingRequests().subscribe({
            next: (requests) => {
                this.pendingRequests = requests;
                this.loading = false;
            },
            error: (err) => {
                console.error('Erreur lors du chargement des demandes:', err);
                this.loading = false;
            }
        });
    }

    loadStats(): void {
        this.validationService.getDashboardStats().subscribe({
            next: (stats) => {
                this.stats = stats;
            },
            error: (err) => {
                console.error('Erreur lors du chargement des statistiques:', err);
            }
        });
    }

    approveRequest(request: ValidationRequest): void {
        const message = `Êtes-vous sûr de vouloir approuver la demande de ${request.username} pour l'organisation "${request.organisationNom}" ?`;
        if (confirm(message)) {
            this.validationService.approveRequest(request.id).subscribe({
                next: () => {
                    // Remove from list immediately for better UX
                    this.pendingRequests = this.pendingRequests.filter(r => r.id !== request.id);
                    this.loadStats(); // Update counters
                    // Optional: Show success toast here if you have a toast service
                    console.log('Demande approuvée avec succès!');
                },
                error: (err) => {
                    console.error('Erreur lors de l\'approbation:', err);
                    alert('Erreur lors de l\'approbation de la demande. Veuillez réessayer.');
                    // Reload to sync with server
                    this.loadPendingRequests();
                }
            });
        }
    }

    rejectRequest(request: ValidationRequest): void {
        const reason = prompt(`Raison du rejet de la demande de ${request.username}:`);
        if (reason !== null && reason.trim() !== '') {
            this.validationService.rejectRequest(request.id, reason).subscribe({
                next: () => {
                    // Remove from list immediately for better UX
                    this.pendingRequests = this.pendingRequests.filter(r => r.id !== request.id);
                    this.loadStats(); // Update counters
                    // Optional: Show success toast here if you have a toast service
                    console.log('Demande rejetée avec succès');
                },
                error: (err) => {
                    console.error('Erreur lors du rejet:', err);
                    alert('Erreur lors du rejet de la demande. Veuillez réessayer.');
                    // Reload to sync with server
                    this.loadPendingRequests();
                }
            });
        } else if (reason === '') {
            alert('Veuillez fournir une raison pour le rejet.');
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
