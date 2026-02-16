import { Component, OnInit } from '@angular/core';
import { AuthService, User } from '../../../../core/services/auth.service';
import { ValidationService, ValidationRequest } from '../../../../core/services/validation.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { PiecejointeService } from '../../../../core/services/piecejointe.service';
import { DonService, DonDetailDTO } from '../../../../core/services/don.service';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css'],
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatCardModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, FormsModule, MatSelectModule, MatProgressSpinnerModule, RouterLink]
})
export class Profil implements OnInit {
  user: User | null = null;
  loading = true;
  validationRequests: ValidationRequest[] = [];
  showValidationForm = false;
  // Organisation form
  organisationNom = '';
  organisationDescription = '';
  localisation = '';
  email = '';
  telephone = '';
  siteWeb = '';

  logoFile?: File;
  logoPreviewUrl: string | null = null;
  uploadedLogoUrl: string | null = null;

  // Personal info edit fields
  isEditingPersonal = false;
  savingPersonal = false;
  personalPrenom = '';
  personalNom = '';
  personalEmail = '';
  personalTelephone = '';
  personalAdresse = '';

  certificateFile?: File;
  certificatePreviewUrl: string | null = null;
  uploadedCertificateUrl: string | null = null;
  requestingValidation = false;

  // Stats
  totalDonsCount = 0;
  totalDonsAmount = 0;
  recentDons: DonDetailDTO[] = [];
  loadingStats = false;

  // Organisation Data
  myOrganisation: Organisation | null = null;
  isEditingOrg = false;
  savingOrg = false;

  constructor(
    private authService: AuthService,
    private validationService: ValidationService,
    private piecejointeService: PiecejointeService,
    private donService: DonService,
    private organisationService: OrganisationService
  ) { }

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe((user: User | null) => {
      this.user = user;
      this.loading = false;
    });

    // Refresh user data from backend to ensure it's up to date
    this.authService.fetchMe().subscribe({
      next: (user: User) => {
        this.user = user;
        this.loadValidationRequests();

        if (user.email) {
          this.loadUserStats(user.email);
        }
        if (this.hasRole('ORG')) {
          this.loadMyOrganisation();
        }
      },
      error: (err: any) => {
        console.error('Erreur lors de la récupération du profil:', err);
      }
    });
  }

  loadMyOrganisation(): void {
    this.organisationService.getMyOrganisation().subscribe({
      next: (org) => {
        this.myOrganisation = org;
        // Pre-fill edit form if needed
        this.organisationNom = org.nom;
        this.organisationDescription = org.description || '';
        this.localisation = org.localisation || '';
        this.email = org.email || '';
        this.telephone = org.telephone || '';
        this.siteWeb = org.siteWeb || '';
      },
      error: (err) => {
        console.error('Erreur lors du chargement de l\'organisation:', err);
      }
    });
  }

  toggleEditPersonal(): void {
    this.isEditingPersonal = !this.isEditingPersonal;
    if (this.isEditingPersonal && this.user) {
      this.personalPrenom = this.user.prenom || '';
      this.personalNom = this.user.nom || '';
      this.personalEmail = this.user.email || '';
      this.personalTelephone = this.user.telephone || '';
      this.personalAdresse = this.user.adresse || '';
    }
  }

  savePersonalUpdate(): void {
    if (!this.personalEmail.trim()) {
      alert('L\'email est requis');
      return;
    }

    this.savingPersonal = true;
    const updateData = {
      prenom: this.personalPrenom,
      nom: this.personalNom,
      email: this.personalEmail,
      telephone: this.personalTelephone,
      adresse: this.personalAdresse
    };

    this.authService.updateMe(updateData).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.isEditingPersonal = false;
        this.savingPersonal = false;
        alert('Profil personnel mis à jour avec succès !');
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour du profil personnel:', err);
        alert('Erreur lors de la mise à jour du profil');
        this.savingPersonal = false;
      }
    });
  }

  toggleEditOrg(): void {
    this.isEditingOrg = !this.isEditingOrg;
    if (this.isEditingOrg && this.myOrganisation) {
      this.organisationNom = this.myOrganisation.nom;
      this.organisationDescription = this.myOrganisation.description || '';
      this.localisation = this.myOrganisation.localisation || '';
      this.email = this.myOrganisation.email || '';
      this.telephone = this.myOrganisation.telephone || '';
      this.siteWeb = this.myOrganisation.siteWeb || '';
    }
  }

  async saveOrganisationUpdate(): Promise<void> {
    if (!this.organisationNom.trim()) {
      alert('Le nom de l\'organisation est requis');
      return;
    }

    this.savingOrg = true;
    const logoUrl = await this.uploadLogoIfNeeded();

    const updateData: Partial<Organisation> = {
      nom: this.organisationNom,
      description: this.organisationDescription,
      localisation: this.localisation,
      email: this.email,
      telephone: this.telephone,
      siteWeb: this.siteWeb
    };

    this.organisationService.updateMyOrganisation(updateData, this.logoFile).subscribe({
      next: (updated) => {
        this.myOrganisation = updated;
        this.isEditingOrg = false;
        this.savingOrg = false;
        this.removeLogo();
        alert('Profil de l\'organisation mis à jour avec succès !');
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour:', err);
        alert('Erreur lors de la mise à jour du profil');
        this.savingOrg = false;
      }
    });
  }

  loadUserStats(email: string): void {
    this.loadingStats = true;
    this.donService.getDonsByEmail(email).subscribe({
      next: (dons) => {
        this.totalDonsCount = dons.length;
        this.totalDonsAmount = dons.reduce((acc, don) => acc + (don.montant || 0), 0);
        this.recentDons = dons.slice(0, 5); // Get last 5 donations
        this.loadingStats = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des statistiques:', err);
        this.loadingStats = false;
      }
    });
  }



  loadValidationRequests(): void {
    this.validationService.getMyRequests().subscribe({
      next: (requests) => {
        this.validationRequests = requests;
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des demandes:', err);
      }
    });
  }

  getInitials(): string {
    if (!this.user?.username) return '?';
    return this.user.username.charAt(0).toUpperCase();
  }

  isAdmin(): boolean {
    if (!this.user) return false;
    const roles = this.user.roles || [];
    const profil = this.user.profil || '';
    return roles.includes('ADMIN') || roles.includes('ROLE_ADMIN') || profil.toUpperCase() === 'ADMIN';
  }

  isOrg(): boolean {
    if (!this.user) return false;
    const roles = this.user.roles || [];
    const profil = this.user.profil || '';
    return (roles.includes('ORG') || roles.includes('ROLE_ORG') ||
      profil.toUpperCase() === 'ORGANISATEUR' || profil.toUpperCase() === 'ORG')
      && !this.isAdmin();
  }

  isDonateur(): boolean {
    if (!this.user) return false;
    return !this.isAdmin() && !this.isOrg();
  }

  getProfileImage(): string | null {
    if (!this.user?.profil) return null;
    if (this.user.profil.startsWith('http')) return this.user.profil;
    return 'http://localhost:8088' + this.user.profil;
  }

  hasRole(role: string): boolean {
    if (!this.user?.roles) return false;
    return this.user.roles.includes(role) || this.user.roles.includes('ROLE_' + role);
  }

  hasPendingRequest(): boolean {
    return this.validationRequests.some(req => req.status === 'PENDING');
  }

  private uploadLogoIfNeeded(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!this.logoFile) {
        console.log('[Profil] Aucun logo à uploader');
        return resolve(null);
      }
      console.log('[Profil] Upload du logo:', this.logoFile.name);
      const currentUserId = this.user?.userId || this.user?.username || '';
      this.piecejointeService.upload(this.logoFile, 'LOGO', String(currentUserId)).subscribe({
        next: (res) => {
          console.log('[Profil] Logo uploadé avec succès:', res.url);
          this.uploadedLogoUrl = res.url;
          resolve(res.url || null);
        },
        error: (err) => {
          console.error('[Profil] Erreur upload logo:', err);
          resolve(null);
        }
      });
    });
  }

  private uploadCertificateIfNeeded(): Promise<string | null> {
    return new Promise((resolve) => {
      if (!this.certificateFile) {
        console.log('[Profil] Aucun certificat à uploader');
        return resolve(null);
      }
      console.log('[Profil] Upload du certificat:', this.certificateFile.name);
      const currentUserId = this.user?.userId || this.user?.username || '';
      this.piecejointeService.upload(this.certificateFile, 'CERTIFICAT', String(currentUserId)).subscribe({
        next: (res) => {
          console.log('[Profil] Certificat uploadé avec succès:', res.url);
          this.uploadedCertificateUrl = res.url;
          resolve(res.url || null);
        },
        error: (err) => {
          console.error('[Profil] Erreur upload certificat:', err);
          resolve(null);
        }
      });
    });
  }

  async requestOrgValidation(): Promise<void> {
    if (!this.organisationNom.trim()) {
      alert('Veuillez entrer le nom de votre organisation');
      return;
    }

    this.requestingValidation = true;

    const logoUrl = await this.uploadLogoIfNeeded();
    const certificateUrl = await this.uploadCertificateIfNeeded();

    console.log('[Profil] Envoi demande avec données:', {
      organisationNom: this.organisationNom,
      logoUrl: logoUrl,
      certificateUrl: certificateUrl,
      localisation: this.localisation,
      email: this.email,

    });

    this.validationService.requestValidation({
      organisationNom: this.organisationNom,
      organisationDescription: this.organisationDescription,
      localisation: this.localisation,
      email: this.email,
      telephone: this.telephone,
      siteWeb: this.siteWeb,

      logoUrl: logoUrl || undefined,
      certificateUrl: certificateUrl || undefined
    }).subscribe({
      next: () => {
        alert('Demande de validation envoyée avec succès!');
        this.resetOrgForm();
        this.loadValidationRequests();
        this.requestingValidation = false;
      },
      error: (err) => {
        console.error('Erreur lors de la demande:', err);
        alert(err.error?.error || 'Erreur lors de la demande de validation');
        this.requestingValidation = false;
      }
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image (png/jpg/jpeg/gif)');
      return;
    }
    this.logoFile = file;
    const reader = new FileReader();
    reader.onload = () => this.logoPreviewUrl = reader.result as string;
    reader.readAsDataURL(file);
  }

  onCertificateSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    if (file.type !== 'application/pdf') {
      alert('Veuillez sélectionner un fichier PDF pour le certificat');
      return;
    }
    this.certificateFile = file;
    // No preview for PDF typically or just show the filename
    this.certificatePreviewUrl = file.name;
  }

  removeLogo(): void {
    this.logoPreviewUrl = null;
    this.uploadedLogoUrl = null;
  }

  removeCertificate(): void {
    this.certificateFile = undefined;
    this.certificatePreviewUrl = null;
    this.uploadedCertificateUrl = null;
  }

  private resetOrgForm(): void {
    this.showValidationForm = false;
    this.organisationNom = '';
    this.organisationDescription = '';
    this.localisation = '';
    this.email = '';
    this.telephone = '';
    this.siteWeb = '';

    this.removeLogo();
    this.removeCertificate();
  }

  toggleValidationForm(): void {
    this.showValidationForm = !this.showValidationForm;
    if (this.showValidationForm) {

    }
  }

  openValidationModal(): void {
    this.showValidationForm = true;

  }

  closeValidationModal(): void {
    this.showValidationForm = false;
    this.resetOrgForm();
  }
}
