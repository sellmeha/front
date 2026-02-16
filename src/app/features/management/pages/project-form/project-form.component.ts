import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjetService, Projet } from '../../../../core/services/projet.service';

@Component({
    selector: 'app-project-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './project-form.component.html',
    styleUrls: ['./project-form.component.css']
})
export class ProjectFormComponent implements OnInit {
    projectForm: FormGroup;
    isEditMode = false;
    projectId: string | null = null;
    loading = false;
    selectedFile: File | null = null;
    imagePreview: string | null = null;

    constructor(
        private fb: FormBuilder,
        private projetService: ProjetService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.projectForm = this.fb.group({
            titre: ['', [Validators.required]],
            description: ['', [Validators.required]],
            objectifFinancier: [0, [Validators.required, Validators.min(1)]],
            budgetLimite: [0, [Validators.min(0)]], // Budget limit to start the project
            dateDebut: ['', [Validators.required]],
            dateFin: ['', [Validators.required]],
            statut: ['ACTIF']
        });
    }

    ngOnInit(): void {
        this.projectId = this.route.snapshot.paramMap.get('id');
        if (this.projectId) {
            this.isEditMode = true;
            this.loadProject();
        }
    }

    loadProject(): void {
        this.loading = true;
        this.projetService.getProjetById(this.projectId!).subscribe({
            next: (project) => {
                this.projectForm.patchValue(project);
                if (project.image) {
                    this.imagePreview = `http://localhost:8088/uploads/projets/${project.image}`;
                }
                this.loading = false;
            },
            error: (err) => {
                console.error('Erreur chargement projet:', err);
                this.loading = false;
            }
        });
    }

    onFileSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;
            const reader = new FileReader();
            reader.onload = () => {
                this.imagePreview = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
    }

    onSubmit(): void {
        if (this.projectForm.invalid) return;

        this.loading = true;
        const formData = new FormData();

        // Append form fields
        Object.keys(this.projectForm.value).forEach(key => {
            const value = this.projectForm.value[key];
            if (value !== null && value !== undefined) {
                formData.append(key, value.toString());
            }
        });

        // Append image if selected
        if (this.selectedFile) {
            formData.append('image', this.selectedFile);
        }

        if (this.isEditMode) {
            this.projetService.updateProjet(this.projectId!, formData).subscribe({
                next: () => this.router.navigate(['/management/dashboard']),
                error: (err) => {
                    console.error('Erreur update:', err);
                    this.loading = false;
                }
            });
        } else {
            this.projetService.createProjet(formData).subscribe({
                next: () => this.router.navigate(['/management/dashboard']),
                error: (err) => {
                    console.error('Erreur creation:', err);
                    this.loading = false;
                }
            });
        }
    }
}
