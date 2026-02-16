import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DonService, DonFinancier } from '../../../../core/services/don.service';
import { AuthService } from '../../../../core/services/auth.service';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';
import { ProjetService, Projet } from '../../../../core/services/projet.service';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';

@Component({
  selector: 'app-faire-don',
  templateUrl: './faire-don.component.html',
  styleUrls: ['./faire-don.component.css'],
  standalone: false
})
export class FaireDonComponent implements OnInit {
  donForm: FormGroup;
  loading = false;
  projectId: number | null = null;
  isOrgAdmin = false;
  organisations: Organisation[] = [];
  projets: Projet[] = [];
  activites: Activite[] = [];
  loadingData = false;
  remainingBudget: number | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private donService: DonService,
    private authService: AuthService,
    private organisationService: OrganisationService,
    private projetService: ProjetService,
    private activiteService: ActiviteService
  ) {
    this.donForm = this.fb.group({
      prenom: ['', Validators.required],
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      donTargetType: ['organisation', Validators.required], // organisation, projet, or activite
      organisationId: [null],
      projetId: [null],
      activiteId: [null],
      montant: ['', [Validators.required, Validators.min(1)]],
      typeDon: ['ponctuel', Validators.required],
      modePaiement: ['carte', Validators.required],
      message: ['']
    });

    // Add conditional validators based on donTargetType
    this.donForm.get('donTargetType')?.valueChanges.subscribe(type => {
      // Reset all target fields
      this.donForm.patchValue({
        organisationId: null,
        projetId: null,
        activiteId: null
      });

      // Set validators based on selection
      const orgControl = this.donForm.get('organisationId');
      const projetControl = this.donForm.get('projetId');
      const activiteControl = this.donForm.get('activiteId');

      if (type === 'organisation') {
        orgControl?.setValidators([Validators.required, (control: any) => {
          const value = control.value;
          if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
            return { required: true };
          }
          return null;
        }]);
        projetControl?.clearValidators();
        activiteControl?.clearValidators();
      } else if (type === 'projet') {
        projetControl?.setValidators([Validators.required, (control: any) => {
          const value = control.value;
          if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
            return { required: true };
          }
          return null;
        }]);
        orgControl?.clearValidators();
        activiteControl?.clearValidators();
      } else if (type === 'activite') {
        activiteControl?.setValidators([Validators.required, (control: any) => {
          const value = control.value;
          if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
            return { required: true };
          }
          return null;
        }]);
        orgControl?.clearValidators();
        projetControl?.clearValidators();
      }

      this.remainingBudget = null;
      orgControl?.updateValueAndValidity();
      projetControl?.updateValueAndValidity();
      activiteControl?.updateValueAndValidity();
    });

    // Watch for target selection changes to update remaining budget
    this.donForm.get('projetId')?.valueChanges.subscribe(id => {
      if (id) this.updateRemainingBudget('projet', id);
    });
    this.donForm.get('activiteId')?.valueChanges.subscribe(id => {
      if (id) this.updateRemainingBudget('activite', id);
    });
  }

  ngOnInit(): void {
    // Vérifier si l'utilisateur est un admin d'organisation ou un admin système
    this.isOrgAdmin = this.authService.hasRole('ORG') || this.authService.hasRole('ADMIN');

    if (this.isOrgAdmin) {
      this.donForm.disable();
    }

    // Récupérer l'ID du projet ou de l'activité depuis l'URL ou queryParams
    const projectParam = this.route.snapshot.paramMap.get('projectId') || this.route.snapshot.queryParams['projetId'];
    const activiteParam = this.route.snapshot.queryParams['activiteId'];

    if (projectParam) {
      this.projectId = typeof projectParam === 'string' ? +projectParam : projectParam;
      this.donForm.patchValue({
        donTargetType: 'projet',
        projetId: this.projectId
      });
      console.log('[FaireDon] Projet pré-sélectionné:', this.projectId);
    } else if (activiteParam) {
      this.donForm.patchValue({
        donTargetType: 'activite',
        activiteId: activiteParam
      });
      console.log('[FaireDon] Activité pré-sélectionnée:', activiteParam);
    }

    // Pré-remplir réactivement avec les infos de l'utilisateur connecté
    this.authService.getCurrentUser().subscribe(user => {
      console.log('👤 [FaireDon] Tentative de récupération user pour pré-remplissage...');
      if (user) {
        console.log('👤 [FaireDon] User trouvé:', user.username);
        console.log('👤 [FaireDon] Données user:', { prenom: user.prenom, nom: user.nom, email: user.email, tel: user.telephone });
        this.donForm.patchValue({
          prenom: user.prenom || '',
          nom: user.nom || '',
          email: user.email || '',
          telephone: user.telephone || ''
        }, { emitEvent: false }); // Avoid triggering valueChanges loops if any
      } else {
        console.warn('⚠️ [FaireDon] Aucun utilisateur connecté trouvé.');
      }
    });

    // Load data for dropdowns
    this.loadData();
  }

  updateRemainingBudget(type: 'projet' | 'activite', id: any): void {
    if (type === 'projet') {
      const projet = this.projets.find(p => p.id?.toString() === id.toString());
      if (projet) {
        this.donService.getTotalMontantByProjet(Number(id)).subscribe(total => {
          this.remainingBudget = (projet.objectifFinancier || 0) - total;
        });
      }
    } else if (type === 'activite') {
      const activite = this.activites.find(a => a.id?.toString() === id.toString());
      if (activite) {
        this.donService.getDonsFinanciersByActivite(id.toString()).subscribe(dons => {
          const total = dons.reduce((sum, d) => sum + (d.montant || 0), 0);
          this.remainingBudget = (activite.objectifFinancier || 0) - total;
        });
      }
    }
  }

  loadData(): void {
    this.loadingData = true;

    // Load organisations
    this.organisationService.getOrganisations().subscribe({
      next: (orgs) => {
        this.organisations = orgs;
        console.log('[FaireDon] ✅ Loaded organisations:', orgs.length);
        orgs.forEach(o => console.log('   - Organisation:', o.nom, 'ID:', o.id));
        this.loadingData = false;
      },
      error: (err) => {
        console.error('[FaireDon] ❌ Error loading organisations:', err);
        console.error('[FaireDon] Error details:', JSON.stringify(err, null, 2));
        this.loadingData = false;
      }
    });

    // Load projects (public endpoint - active projects only)
    this.projetService.getProjetsActifs().subscribe({
      next: (projs) => {
        this.projets = projs;
        console.log('[FaireDon] ✅ Loaded projects:', projs.length);
        projs.forEach(p => console.log('   - Projet:', p.titre, 'ID:', p.id));
        if (projs.length === 0) {
          console.warn('[FaireDon] ⚠️ No active projects found!');
        }
      },
      error: (err) => {
        console.error('[FaireDon] ❌ Error loading projects:', err);
        console.error('[FaireDon] Error details:', JSON.stringify(err, null, 2));
        alert('Erreur lors du chargement des projets. Veuillez réessayer.');
      }
    });

    // Load activities (public endpoint)
    this.activiteService.getPublicActivites().subscribe({
      next: (acts) => {
        this.activites = acts;
        console.log('[FaireDon] ✅ Loaded activities:', acts.length);
        acts.forEach(a => console.log('   - Activité:', a.titre, 'ID:', a.id));
        if (acts.length === 0) {
          console.warn('[FaireDon] ⚠️ No public activities found!');
        }
      },
      error: (err) => {
        console.error('[FaireDon] ❌ Error loading activities:', err);
        console.error('[FaireDon] Error details:', JSON.stringify(err, null, 2));
        alert('Erreur lors du chargement des activités. Veuillez réessayer.');
      }
    });
  }

  onSubmit(): void {
    if (this.isOrgAdmin) {
      alert("Les administrateurs et les organisations ne peuvent pas effectuer de dons.");
      return;
    }

    if (this.donForm.valid) {
      this.loading = true;
      const formValue = this.donForm.value;
      const donTargetType = formValue.donTargetType;

      console.log('[FaireDon] Form values:', formValue);
      console.log('[FaireDon] Don target type:', donTargetType);
      console.log('[FaireDon] Organisation ID:', formValue.organisationId);
      console.log('[FaireDon] Projet ID:', formValue.projetId);
      console.log('[FaireDon] Activite ID:', formValue.activiteId);

      const donData: DonFinancier = {
        nom: formValue.nom,
        prenom: formValue.prenom,
        email: formValue.email,
        telephone: formValue.telephone,
        montantFinancier: formValue.montant,
        modePaiement: formValue.modePaiement,
        dateDon: new Date().toISOString().split('T')[0] // Use dateDon to match backend entity
      };

      // Set the appropriate target ID based on selection
      if (donTargetType === 'organisation') {
        const orgId = formValue.organisationId;
        // Handle both string and null values
        if (orgId && orgId !== null && orgId !== '' && orgId !== 'null') {
          donData.organisationId = String(orgId).trim();
        } else {
          donData.organisationId = null;
        }
        // Clear other target IDs
        donData.projetId = undefined;
        donData.activiteId = undefined;
        console.log('[FaireDon] Setting organisationId:', donData.organisationId, 'from formValue:', formValue.organisationId);
      } else if (donTargetType === 'projet') {
        const projetIdValue = formValue.projetId || this.projectId;
        // Handle both string and number values - Projet.id is Long in backend
        if (projetIdValue && projetIdValue !== null && projetIdValue !== '' && projetIdValue !== 'null') {
          donData.projetId = typeof projetIdValue === 'string' ? +projetIdValue : Number(projetIdValue);
        } else {
          donData.projetId = null;
        }
        // Clear other target IDs
        donData.organisationId = undefined;
        donData.activiteId = undefined;
        console.log('[FaireDon] Setting projetId:', donData.projetId, 'from formValue:', formValue.projetId);
      } else if (donTargetType === 'activite') {
        const activiteId = formValue.activiteId;
        // Handle both string and null values
        if (activiteId && activiteId !== null && activiteId !== '' && activiteId !== 'null') {
          donData.activiteId = String(activiteId).trim();
        } else {
          donData.activiteId = null;
        }
        // Clear other target IDs
        donData.organisationId = undefined;
        donData.projetId = undefined;
        console.log('[FaireDon] Setting activiteId:', donData.activiteId, 'from formValue:', formValue.activiteId);
      }

      console.log('[FaireDon] Final donation data:', donData);

      this.donService.createDonFinancier(donData).subscribe({
        next: () => {
          alert('Merci pour votre générosité ! Votre don a été enregistré.');
          this.router.navigate(['/mes-dons']);
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur lors du don:', err);
          const errorMessage = err.error?.message || err.error || "Une erreur est survenue lors de l'enregistrement de votre don.";
          alert(errorMessage);
          this.loading = false;
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.donForm.controls).forEach(key => {
        this.donForm.get(key)?.markAsTouched();
      });
    }
  }
}
