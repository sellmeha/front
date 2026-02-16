import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { ProjetService, Projet } from '../../../../core/services/projet.service';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';
import { AuthService, User } from '../../../../core/services/auth.service';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';
import { DonService, DonDetailDTO } from '../../../../core/services/don.service';

@Component({
    selector: 'app-management-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatCardModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        MatTableModule
    ],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.css']
})
export class ManagementDashboardComponent implements OnInit {
    projets: Projet[] = [];
    activites: Activite[] = [];
    organisation: Organisation | null = null;
    user: User | null = null;
    loading = true;
    logoPreviewUrl: string | null = null;
    dons: DonDetailDTO[] = [];
    totalDons = 0;
    loadingDons = false;
    displayedColumns: string[] = ['donateur', 'montant', 'date', 'destination', 'modePaiement'];

    constructor(
        private projetService: ProjetService,
        private activiteService: ActiviteService,
        private authService: AuthService,
        private organisationService: OrganisationService,
        private donService: DonService
    ) { }

    ngOnInit(): void {
        this.authService.getCurrentUser().subscribe(user => {
            this.user = user;
            if (user?.orgId) {
                this.loadOrganisation();
            }
        });

        this.loadData();
    }

    loadData(): void {
        this.loading = true;

        // Backend automatically filters by organization ID from JWT for ORG users
        this.projetService.getAllProjets().subscribe({
            next: (projets) => {
                // Backend already filters by orgId from JWT, so we can use all returned projects
                this.projets = projets;
                this.checkLoading();
            },
            error: (err) => {
                console.error('Error loading projects:', err);
                this.checkLoading();
            }
        });

        // Backend automatically filters by organization ID from JWT
        this.activiteService.listByOrganisationId('').subscribe({
            next: (activites) => {
                // Backend already filters by orgId from JWT, so we can use all returned activities
                this.activites = activites;
                this.checkLoading();
            },
            error: (err) => {
                console.error('Error loading activities:', err);
                this.checkLoading();
            }
        });
    }

    loadOrganisation(): void {
        if (!this.user?.orgId) return;

        this.organisationService.getMyOrganisation().subscribe({
            next: (org) => {
                this.organisation = org;
                if (org.logo) {
                    this.logoPreviewUrl = org.logo.startsWith('http')
                        ? org.logo
                        : `http://localhost:8088/uploads/logos/${org.logo}`;
                }
                // Load donations for this organization
                this.loadDons(org.id!);
            },
            error: (err) => {
                console.error('Error loading organization:', err);
            }
        });
    }

    loadDons(organisationId: string): void {
        if (!organisationId) {
            console.warn('[Dashboard] No organisation ID provided for loading donations');
            return;
        }

        console.log('[Dashboard] Loading donations for organisation:', organisationId);
        this.loadingDons = true;
        this.donService.getAllDonsForOrganisation(organisationId).subscribe({
            next: (dons) => {
                console.log('[Dashboard] Donations loaded:', dons.length, 'donations');
                this.dons = dons;
                this.totalDons = dons.reduce((sum, don) => sum + (don.montant || 0), 0);
                this.loadingDons = false;
            },
            error: (err) => {
                console.error('[Dashboard] Error loading donations:', err);
                console.error('[Dashboard] Error details:', JSON.stringify(err, null, 2));
                this.loadingDons = false;
                // Initialize empty arrays to show the section even on error
                this.dons = [];
                this.totalDons = 0;
            }
        });
    }

    getDestination(don: DonDetailDTO): string {
        if (don.details) {
            if (don.details.includes('Destination: Projet')) return 'Projet';
            if (don.details.includes('Destination: Activité')) return 'Activité';
            if (don.details.includes('Destination: Organisation')) return 'Organisation';
        }
        return 'N/A';
    }

    getModePaiement(don: DonDetailDTO): string {
        if (don.details) {
            const match = don.details.match(/Mode: (\w+)/);
            return match ? match[1] : 'N/A';
        }
        return 'N/A';
    }

    checkLoading(): void {
        this.loading = false;
    }
}
