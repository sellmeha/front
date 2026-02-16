// src/app/features/donateur/pages/home/home.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../../../core/services/auth.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ProjetService } from '../../../../core/services/projet.service';
import { ActiviteService } from '../../../../core/services/activite.service';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: false,
})
export class HomeComponent implements OnInit, OnDestroy {
  isLoggedIn: boolean = false;
  userName: string = 'Cher Donateur';
  userEmail: string = '';
  // Slider images
  sliderImages: string[] = [
    'assets/images/sedraye.png.jpeg',
    'assets/images/sadagha.png.jpg',
    'assets/images/eau.png.jpeg',
    'assets/images/main.png.jpeg',
    'assets/images/blog-ed.png',
    'assets/images/z7sla.jpg'
  ];
  currentSlide: number = 0;
  private sliderInterval: any;

  // Statistiques simulées pour l'utilisateur connecté
  contributedProjects: number = 5;
  impactedLives: number = 250;
  lastDonationAmount: string = '50€';
  lastDonationProject: string = 'Éducation pour tous';
  totalDonatedAmount: string = '200€';

  private authSubscription: Subscription | undefined;

  projects: any[] = [];
  activities: any[] = [];
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private projetService: ProjetService,
    private activiteService: ActiviteService
  ) { }

  ngOnInit(): void {
    this.loadData();
    this.startSlider();
    this.authSubscription = this.authService.isLoggedIn().subscribe(loggedIn => {
      this.isLoggedIn = loggedIn;
      if (loggedIn) {
        this.authService.getCurrentUser().subscribe(user => {
          if (user) {
            this.userName = user.username || user.email.split('@')[0];
            this.userEmail = user.email;
            // Les stats ici restent simulées pour l'instant
            this.contributedProjects = 5;
            this.impactedLives = 250;
            this.lastDonationAmount = '50€';
            this.lastDonationProject = 'Éducation pour tous';
            this.totalDonatedAmount = '200€';
          }
        });
      } else {
        this.userName = 'Cher Visiteur';
        this.userEmail = '';
        this.contributedProjects = 0;
        this.impactedLives = 0;
        this.lastDonationAmount = '';
        this.lastDonationProject = '';
        this.totalDonatedAmount = '';
      }
    });
  }

  loadData(): void {
    this.loading = true;
    // Charger les projets actifs
    this.projetService.getProjetsActifs().subscribe({
      next: (projets) => {
        this.projects = projets;
        console.log('[HomeComponent] ✅ Loaded projects:', projets.length);
        projets.forEach(p => console.log('   - Projet:', p.titre, 'ID:', p.id));
        this.loading = false;
      },
      error: (err) => {
        console.error('[HomeComponent] ❌ Error loading projects:', err);
        console.error('[HomeComponent] Error details:', JSON.stringify(err, null, 2));
        this.loading = false;
      }
    });

    // Charger les activités publiques
    this.activiteService.getPublicActivites().subscribe({
      next: (activites) => {
        this.activities = activites;
        console.log('[HomeComponent] ✅ Loaded activities:', activites.length);
        activites.forEach(a => console.log('   - Activité:', a.titre, 'ID:', a.id));
      },
      error: (err) => {
        console.error('[HomeComponent] ❌ Error loading activities:', err);
        console.error('[HomeComponent] Error details:', JSON.stringify(err, null, 2));
      }
    });
  }

  getProjectImage(image: string | undefined): string {
    if (image) {
      return `http://localhost:8088/uploads/projets/${image}`;
    }
    return 'assets/images/blog-ed.png'; // Fallback to an existing image
  }

  getActivityImage(image: string | undefined): string {
    if (image) {
      return `http://localhost:8088/uploads/activites/${image}`;
    }
    return 'assets/images/eau.png'; // Fallback to an existing image
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
    if (this.sliderInterval) {
      clearInterval(this.sliderInterval);
    }
  }

  startSlider(): void {
    this.sliderInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.sliderImages.length;
  }

  prevSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.sliderImages.length) % this.sliderImages.length;
  }

  setSlide(index: number): void {
    this.currentSlide = index;
    clearInterval(this.sliderInterval);
    this.startSlider();
  }

  ouvrirModalDon() {
    console.log('Ouvrir modale de don');
  }

  decouvrirProjets() {
    this.router.navigate(['/organisations']);
  }

  goToInscription(event: Event): void {
    event.preventDefault();
    this.router.navigate(['/inscription']).then(success => {
      if (!success) window.location.hash = '/inscription';
    });
  }

  faireDon(projectId: string | undefined) {
    if (this.isDonateur()) {
      if (projectId) {
        console.log(`Faire un don pour le projet/activité: ${projectId}`);
        this.router.navigate(['/faire-don'], {
          queryParams: { projectId: projectId }
        });
      } else {
        this.router.navigate(['/faire-don']);
      }
    } else {
      alert("Seuls les donateurs peuvent effectuer des dons.");
    }
  }

  isDonateur(): boolean {
    const user = this.authService.getUser();
    if (!user) return true; // Let anonymous users see the buttons (they will be prompted to log in)
    const roles = user.roles || [];
    const profil = user.profil || '';
    const isUser = roles.includes('USER') || roles.includes('ROLE_USER') || profil.toUpperCase() === 'DONATEUR';
    return isUser && !this.isAdmin() && !this.isOrg();
  }

  isAdmin(): boolean {
    const user = this.authService.getUser();
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    return roles.includes('ADMIN') || roles.includes('ROLE_ADMIN') || profil.toUpperCase() === 'ADMIN';
  }

  isOrg(): boolean {
    const user = this.authService.getUser();
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    return (roles.includes('ORG') || roles.includes('ROLE_ORG') || profil.toUpperCase() === 'ORGANISATEUR' || profil.toUpperCase() === 'ORG')
      && !this.isAdmin();
  }
}
