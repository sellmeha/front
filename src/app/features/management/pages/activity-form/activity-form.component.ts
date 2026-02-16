import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';

@Component({
    selector: 'app-activity-form',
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
        MatProgressSpinnerModule
    ],
    templateUrl: './activity-form.component.html',
    styleUrls: ['./activity-form.component.css']
})
export class ActivityFormComponent implements OnInit {
    activityForm: FormGroup;
    isEditMode = false;
    activityId: string | null = null;
    loading = false;
    selectedFile: File | null = null;
    imagePreview: string | null = null;

    constructor(
        private fb: FormBuilder,
        private activiteService: ActiviteService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.activityForm = this.fb.group({
            titre: ['', [Validators.required]],
            description: [''],
            dateDebut: ['', [Validators.required]],
            dateFin: [''],
            latitude: [0, [Validators.required]],
            longitude: [0, [Validators.required]]
        });
    }

    ngOnInit(): void {
        this.activityId = this.route.snapshot.paramMap.get('id');
        if (this.activityId) {
            this.isEditMode = true;
            // loadActivity logic here if needed
        }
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
        if (this.activityForm.invalid) return;

        this.loading = true;
        const formData = new FormData();

        // Append form fields
        Object.keys(this.activityForm.value).forEach(key => {
            const value = this.activityForm.value[key];
            if (value !== null && value !== undefined) {
                formData.append(key, value.toString());
            }
        });

        // Append image if selected
        if (this.selectedFile) {
            formData.append('image', this.selectedFile);
        }

        if (this.isEditMode) {
            this.activiteService.updateActivite(this.activityId!, formData).subscribe({
                next: () => this.router.navigate(['/management/dashboard']),
                error: (err) => {
                    console.error('Erreur update:', err);
                    this.loading = false;
                }
            });
        } else {
            this.activiteService.createActivite(formData).subscribe({
                next: () => this.router.navigate(['/management/dashboard']),
                error: (err) => {
                    console.error('Erreur creation:', err);
                    this.loading = false;
                }
            });
        }
    }
}
