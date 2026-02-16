import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { SecteurService, Secteur } from '../../../../core/services/secteur.service';

import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SuccessDialogComponent } from '../../../../shared/components/success-dialog/success-dialog.component';

@Component({
  selector: 'app-inscription',
  templateUrl: './inscription.component.html',
  styleUrls: ['./inscription.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, SuccessDialogComponent]
})
export class InscriptionComponent implements OnInit {
  inscriptionForm: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  selectedFile: File | null = null;
  secteurs: Secteur[] = [];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog,
    private secteurService: SecteurService
  ) {
    console.log('🏗️ [InscriptionComponent] Constructor called');
    this.inscriptionForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      prenom: ['', Validators.required],
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      telephone: ['', Validators.required],
      adresse: ['', Validators.required],
      profil: ['DONATEUR', Validators.required],
      // Organisation fields
      organisationNom: [''],
      description: [''],
      secteurId: [[]],
      localisation: [''],
      orgEmail: ['', Validators.email],
      orgTelephone: [''],
      siteWeb: ['']
    });

    // Handle conditional validators for organization fields
    this.inscriptionForm.get('profil')?.valueChanges.subscribe(profil => {
      this.updateOrgValidators(profil);
    });
  }

  ngOnInit(): void {
    this.loadSecteurs();
  }

  loadSecteurs() {
    this.secteurService.getSecteurs().subscribe({
      next: (data) => {
        this.secteurs = data;
        console.log('✅ [Inscription] Secteurs chargés:', data.length);
      },
      error: (err) => console.error('❌ [Inscription] Erreur chargement secteurs:', err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  private updateOrgValidators(profil: string) {
    const orgFields = ['organisationNom', 'description', 'localisation', 'orgEmail', 'orgTelephone', 'secteurId'];
    orgFields.forEach(fieldName => {
      const control = this.inscriptionForm.get(fieldName);
      if (profil === 'ORGANISATEUR') {
        if (fieldName === 'orgEmail') {
          control?.setValidators([Validators.required, Validators.email]);
        } else {
          control?.setValidators([Validators.required]);
        }
      } else {
        control?.clearValidators();
      }
      control?.updateValueAndValidity();
    });
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';

    if (this.inscriptionForm.valid) {
      this.loading = true;
      const formData = this.inscriptionForm.value;

      // Utiliser FormData pour supporter l'upload d'image
      const payload = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          payload.append(key, formData[key]);
        }
      });

      if (this.selectedFile) {
        payload.append('logoFile', this.selectedFile);
      }

      console.log('📝 [Inscription] Envoi des données (FormData)');

      this.authService.register(payload).subscribe({
        next: (response) => {
          console.log('✅ [Inscription] Succès:', response);
          this.loading = false;
          console.log('✅ [Inscription] Succès:', response);
          this.loading = false;


          const dialogRef = this.dialog.open(SuccessDialogComponent, {
            data: {
              message: 'Votre compte a été créé avec succès.',
              buttonText: 'Accéder à mon compte'
            },
            width: '400px',
            panelClass: 'custom-dialog-container',
            disableClose: true
          });

          dialogRef.afterClosed().subscribe(() => {
            this.router.navigate(['/connexion']);
          });
        },
        error: (err) => {
          console.error('❌ [Inscription] Erreur:', err);
          this.loading = false;
          this.errorMessage = err.error?.error || 'Une erreur est survenue lors de l\'inscription. Veuillez réessayer.';
        }
      });
    }
  }
}
