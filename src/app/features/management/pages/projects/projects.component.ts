import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjetService, Projet } from '../../../../core/services/projet.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
    selector: 'app-projects',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatCardModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './projects.component.html',
    styleUrl: './projects.component.css'
})
export class ProjectsComponent implements OnInit {
    projets: Projet[] = [];
    loading = true;

    constructor(
        private projetService: ProjetService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.loadProjects();
    }

    loadProjects(): void {
        this.loading = true;
        // Backend automatically filters by organization ID from JWT
        this.projetService.getAllProjets().subscribe({
            next: (projets) => {
                this.projets = projets;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading projects:', err);
                this.loading = false;
            }
        });
    }

    deleteProjet(id: string): void {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
            this.projetService.deleteProjet(id).subscribe({
                next: () => {
                    this.loadProjects();
                },
                error: (err) => {
                    console.error('Error deleting project:', err);
                    alert('Erreur lors de la suppression du projet');
                }
            });
        }
    }

    getProjectImageUrl(image: string | undefined): string {
        if (!image) return '';
        if (image.startsWith('http')) return image;
        return `http://localhost:8088/uploads/projets/${image}`;
    }
}

