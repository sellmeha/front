import { Component, OnInit } from '@angular/core';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';
import { ProjetService, Projet } from '../../../../core/services/projet.service';
import { ActiviteService, Activite } from '../../../../core/services/activite.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-organisations',
  standalone: false,
  templateUrl: './organisations.component.html',
  styleUrls: ['./organisations.component.css']
})
export class OrganisationsComponent implements OnInit {
  organisations: Organisation[] = [];
  projects: Projet[] = [];
  activities: Activite[] = [];
  loading = true;
  loadingProjects = false;
  loadingActivities = false;
  failedLogos: Set<string> = new Set();

  @ViewChild('projetsSection') projetsSection!: ElementRef;
  @ViewChild('activitesSection') activitesSection!: ElementRef;

  constructor(
    private organisationService: OrganisationService,
    private projetService: ProjetService,
    private activiteService: ActiviteService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.loadOrganisations();
    this.loadProjects();
    this.loadActivities();

    // Listen for fragment changes
    this.route.fragment.subscribe(fragment => {
      if (fragment) {
        setTimeout(() => this.scrollToFragment(fragment), 500);
      } else {
        // If no fragment, scroll to top (Organisations section)
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  scrollToFragment(fragment: string): void {
    const element = document.getElementById(fragment);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  loadOrganisations(): void {
    this.organisationService.getOrganisations().subscribe({
      next: (data) => {
        this.organisations = data;
        console.log('[Organisations] ✅ Organisations chargées:', data.length);
        // Debug: log logo URLs
        data.forEach(org => {
          if (org.logo) {
            console.log(`[Organisations] Org "${org.nom}": logo="${org.logo}", URL="${this.getLogoUrl(org.logo)}"`);
          }
        });
        this.loading = false;
      },
      error: (err) => {
        console.error('[Organisations] ❌ Erreur lors du chargement des organisations:', err);
        this.loading = false;
      }
    });
  }

  loadProjects(): void {
    this.loadingProjects = true;
    this.projetService.getProjetsActifs().subscribe({
      next: (projets) => {
        // Map organization details if available
        this.projects = projets.map(p => {
          if (p.organisationId) {
            const org = this.organisations.find(o => o.id === p.organisationId);
            if (org) {
              return { ...p, organisationNom: org.nom, organisationLogo: org.logo };
            }
          }
          return p;
        });
        console.log('[Organisations] ✅ Projets chargés:', this.projects.length);
        this.projects.forEach(p => console.log('   - Projet:', p.titre, 'ID:', p.id, 'Org:', p.organisationNom));
        this.loadingProjects = false;
      },
      error: (err) => {
        console.error('[Organisations] ❌ Erreur lors du chargement des projets:', err);
        this.loadingProjects = false;
      }
    });
  }

  getGroupedProjects(): { organisationNom: string, logo: string | undefined, projects: Projet[] }[] {
    const groups: { [key: string]: { organisationNom: string, logo: string | undefined, projects: Projet[] } } = {};

    this.projects.forEach(p => {
      const orgName = p.organisationNom || 'Autre';
      if (!groups[orgName]) {
        groups[orgName] = {
          organisationNom: orgName,
          logo: p.organisationLogo,
          projects: []
        };
      }
      groups[orgName].projects.push(p);
    });

    return Object.values(groups);
  }

  loadActivities(): void {
    this.loadingActivities = true;
    this.activiteService.getPublicActivites().subscribe({
      next: (activites) => {
        // Map organisationLogo if available
        this.activities = activites.map(a => {
          if (a.organisationId) {
            const org = this.organisations.find(o => o.id === a.organisationId);
            if (org) {
              return { ...a, organisationLogo: org.logo };
            }
          }
          return a;
        });
        console.log('[Organisations] ✅ Activités chargées:', this.activities.length);
        this.activities.forEach(a => console.log('   - Activité:', a.titre, 'ID:', a.id, 'Org:', a.organisationNom));
        this.loadingActivities = false;
      },
      error: (err) => {
        console.error('[Organisations] ❌ Erreur lors du chargement des activités:', err);
        this.loadingActivities = false;
      }
    });
  }

  getGroupedActivities(): { organisationNom: string, logo: string | undefined, activities: Activite[] }[] {
    const groups: { [key: string]: { organisationNom: string, logo: string | undefined, activities: Activite[] } } = {};

    this.activities.forEach(a => {
      const orgName = a.organisationNom || 'Autre';
      if (!groups[orgName]) {
        groups[orgName] = {
          organisationNom: orgName,
          logo: a.organisationLogo,
          activities: []
        };
      }
      groups[orgName].activities.push(a);
    });

    return Object.values(groups);
  }

  getProjectImage(image: string | undefined): string {
    if (image) {
      return `http://localhost:8088/uploads/projets/${image}`;
    }
    return 'assets/images/blog-ed.png';
  }

  getActivityImage(image: string | undefined): string {
    if (image) {
      return `http://localhost:8088/uploads/activites/${image}`;
    }
    return 'assets/images/eau.png';
  }

  faireDonProjet(projectId: string | undefined): void {
    if (projectId) {
      this.router.navigate(['/faire-don'], {
        queryParams: { projetId: projectId }
      });
    } else {
      this.router.navigate(['/faire-don']);
    }
  }

  faireDonActivite(activiteId: string | undefined): void {
    if (activiteId) {
      this.router.navigate(['/faire-don'], {
        queryParams: { activiteId: activiteId }
      });
    } else {
      this.router.navigate(['/faire-don']);
    }
  }

  getLogoUrl(logo: string | undefined): string {
    if (!logo) return '';

    // If it's already a full URL (starts with http), return as is
    if (logo.startsWith('http://') || logo.startsWith('https://')) {
      return logo;
    }

    // If it's just a filename, construct the full URL
    // Handle both cases: just filename or path with filename
    let filename = logo;
    if (logo.includes('/')) {
      filename = logo.substring(logo.lastIndexOf('/') + 1);
    }

    return `http://localhost:8088/uploads/logos/${filename}`;
  }

  onImageError(event: any, orgId: string | undefined): void {
    if (!orgId) return;
    console.warn('[Organisations] Erreur chargement logo pour org:', orgId, event);
    // Mark this logo as failed so we show icon instead
    this.failedLogos.add(orgId);
    // Hide the broken image
    if (event.target) {
      event.target.style.display = 'none';
    }
  }

  shouldShowIcon(org: Organisation): boolean {
    if (!org.id) return !org.logo || !org.logo.trim();
    return !org.logo || !org.logo.trim() || this.failedLogos.has(org.id);
  }
}
