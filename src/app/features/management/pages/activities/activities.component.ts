import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
    selector: 'app-activities',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        DatePipe,
        MatIconModule,
        MatButtonModule,
        MatCardModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './activities.component.html',
    styleUrl: './activities.component.css'
})
export class ActivitiesComponent implements OnInit {
    activites: Activite[] = [];
    loading = true;

    constructor(
        private activiteService: ActiviteService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.loadActivities();
    }

    loadActivities(): void {
        this.loading = true;
        // Backend automatically filters by organization ID from JWT
        this.activiteService.listByOrganisationId('').subscribe({
            next: (activites) => {
                this.activites = activites;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading activities:', err);
                this.loading = false;
            }
        });
    }

    deleteActivite(id: string): void {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette activité ?')) {
            this.activiteService.deleteActivite(id).subscribe({
                next: () => {
                    this.loadActivities();
                },
                error: (err) => {
                    console.error('Error deleting activity:', err);
                    alert('Erreur lors de la suppression de l\'activité');
                }
            });
        }
    }

    getActivityImageUrl(image: string | undefined): string {
        if (!image) return '';
        if (image.startsWith('http')) return image;
        return `http://localhost:8088/uploads/activites/${image}`;
    }
}

