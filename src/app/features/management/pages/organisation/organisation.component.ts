import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AuthService, User } from '../../../../core/services/auth.service';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';
import { ProjetService, Projet } from '../../../../core/services/projet.service';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';

@Component({
    selector: 'app-organisation',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatCardModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        MatInputModule,
        MatFormFieldModule
    ],
    templateUrl: './organisation.component.html',
    styleUrl: './organisation.component.css'
})
export class OrganisationComponent implements OnInit {
    organisation: Organisation | null = null;
    user: User | null = null;
    loading = true;
    orgLoading = false;
    editMode = false;
    logoFile?: File;
    logoPreviewUrl: string | null = null;
    currentView: 'default' | 'projects' | 'activities' = 'default';
    projets: Projet[] = [];
    projectsLoading = false;
    activites: Activite[] = [];
    activitiesLoading = false;

    // Edit form fields
    orgForm = {
        nom: '',
        description: '',
        localisation: '',
        telephone: '',
        siteWeb: '',
        email: ''
    };

    constructor(
        private authService: AuthService,
        private organisationService: OrganisationService,
        private projetService: ProjetService,
        private activiteService: ActiviteService,
        private route: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit(): void {
        // Check view mode from query parameter
        this.route.queryParams.subscribe(params => {
            const view = params['view'];
            if (view === 'projects') {
                this.currentView = 'projects';
                this.loadProjects();
            } else if (view === 'activities') {
                this.currentView = 'activities';
                this.loadActivities();
            } else {
                this.currentView = 'default';
            }
        });

        this.authService.getCurrentUser().subscribe(user => {
            this.user = user;
            if (user?.orgId) {
                this.loadOrganisation();
            } else {
                this.loading = false;
            }
        });
    }

    loadOrganisation(): void {
        if (!this.user?.orgId) return;
        
        this.orgLoading = true;
        this.loading = true;
        this.organisationService.getMyOrganisation().subscribe({
            next: (org) => {
                this.organisation = org;
                this.orgForm = {
                    nom: org.nom || '',
                    description: org.description || '',
                    localisation: org.localisation || '',
                    telephone: org.telephone || '',
                    siteWeb: org.siteWeb || '',
                    email: org.email || ''
                };
                if (org.logo) {
                    this.logoPreviewUrl = org.logo.startsWith('http') 
                        ? org.logo 
                        : `http://localhost:8088/uploads/logos/${org.logo}`;
                }
                this.orgLoading = false;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading organization:', err);
                this.orgLoading = false;
                this.loading = false;
            }
        });
    }

    toggleEditMode(): void {
        this.editMode = !this.editMode;
        if (!this.editMode) {
            // Reset form
            this.loadOrganisation();
            this.logoFile = undefined;
            this.logoPreviewUrl = this.organisation?.logo 
                ? (this.organisation.logo.startsWith('http') 
                    ? this.organisation.logo 
                    : `http://localhost:8088/uploads/logos/${this.organisation.logo}`)
                : null;
        }
    }

    onLogoSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (!input.files || input.files.length === 0) return;
        const file = input.files[0];
        if (!file.type.startsWith('image/')) {
            alert('Veuillez sélectionner une image');
            return;
        }
        this.logoFile = file;
        const reader = new FileReader();
        reader.onload = () => this.logoPreviewUrl = reader.result as string;
        reader.readAsDataURL(file);
    }

    saveOrganisation(): void {
        if (!this.organisation) return;

        this.orgLoading = true;
        this.organisationService.updateMyOrganisation(this.orgForm, this.logoFile).subscribe({
            next: (updatedOrg) => {
                this.organisation = updatedOrg;
                this.editMode = false;
                this.logoFile = undefined;
                if (updatedOrg.logo) {
                    this.logoPreviewUrl = updatedOrg.logo.startsWith('http') 
                        ? updatedOrg.logo 
                        : `http://localhost:8088/uploads/logos/${updatedOrg.logo}`;
                }
                this.orgLoading = false;
                alert('Organisation mise à jour avec succès !');
            },
            error: (err) => {
                console.error('Error updating organization:', err);
                this.orgLoading = false;
                alert('Erreur lors de la mise à jour de l\'organisation');
            }
        });
    }

    loadProjects(): void {
        this.projectsLoading = true;
        this.projetService.getAllProjets().subscribe({
            next: (projets) => {
                this.projets = projets;
                this.projectsLoading = false;
            },
            error: (err) => {
                console.error('Error loading projects:', err);
                this.projectsLoading = false;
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

    loadActivities(): void {
        this.activitiesLoading = true;
        this.activiteService.listByOrganisationId('').subscribe({
            next: (activites) => {
                this.activites = activites;
                this.activitiesLoading = false;
            },
            error: (err) => {
                console.error('Error loading activities:', err);
                this.activitiesLoading = false;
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

