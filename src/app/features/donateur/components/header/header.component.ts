import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService, User } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { NotificationBellComponent } from '../../../../components/notification-bell/notification-bell.component';
import { NotificationService } from '../../../../core/services/notification.service';
import { OrganisationService, Organisation } from '../../../../core/services/organisation.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatBadgeModule,
    MatButtonModule,
    NotificationBellComponent
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  loggedIn$: Observable<boolean>;
  currentUser$: Observable<User | null>;
  notificationCount: number = 0;
  isAccountDropdownOpen: boolean = false;
  isNotificationDropdownOpen: boolean = false;
  orgLogo: string | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private organisationService: OrganisationService,
    private elementRef: ElementRef
  ) {
    this.loggedIn$ = this.authService.isLoggedIn();
    this.currentUser$ = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    this.loggedIn$.subscribe(isLoggedIn => {
      if (isLoggedIn) {
        this.loadNotificationCount();
        this.checkOrgLogo();
      } else {
        this.isAccountDropdownOpen = false;
        this.notificationCount = 0;
        this.orgLogo = null;
      }
    });
  }

  private checkOrgLogo(): void {
    this.currentUser$.subscribe(user => {
      console.log('🔍 [Header] Active User Object:', user);
      if (user && this.isOrg(user)) {
        this.organisationService.getMyOrganisation().subscribe({
          next: (org) => {
            this.orgLogo = org.logo || null;
          },
          error: (err) => console.error('Erreur chargement logo org header:', err)
        });
      } else {
        this.orgLogo = null;
      }
    });
  }

  toggleAccountDropdown(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }
    console.log('[Header] toggleAccountDropdown called. Previous state:', this.isAccountDropdownOpen);
    this.isAccountDropdownOpen = !this.isAccountDropdownOpen;
    console.log('[Header] toggleAccountDropdown new state:', this.isAccountDropdownOpen);
    if (this.isAccountDropdownOpen) {
      this.isNotificationDropdownOpen = false;
    }
  }

  closeDropdowns() {
    this.isAccountDropdownOpen = false;
    this.isNotificationDropdownOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const clickedInside = this.elementRef.nativeElement.contains(target);
    console.log('🔘 [Header] Click detected:', {
      clickedInside,
      tagName: target.tagName,
      className: target.className,
      id: target.id,
      text: target.innerText?.substring(0, 20),
      path: event.composedPath().map((el: any) => el.tagName || 'WINDOW').join(' > ')
    });
    if (!clickedInside) {
      this.closeDropdowns();
    }
  }


  logout(): void {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout();
      this.router.navigate(['/']);
    }
  }

  hasManagementRole(user: User | null): boolean {
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    return roles.some(r => ['ORG', 'ROLE_ORG', 'ADMIN', 'ROLE_ADMIN'].includes(r)) ||
      ['ORGANISATEUR', 'ADMIN', 'ORG'].includes(profil.toUpperCase());
  }

  isAdmin(user: User | null): boolean {
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    const isAdmin = roles.includes('ADMIN') || roles.includes('ROLE_ADMIN') || profil.toUpperCase() === 'ADMIN';
    console.log('[HeaderComponent] isAdmin check:', { username: user.username, roles, profil, isAdmin });
    return isAdmin;
  }

  isOrg(user: User | null): boolean {
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    const isOrg = (roles.includes('ORG') || roles.includes('ROLE_ORG') || profil.toUpperCase() === 'ORGANISATEUR' || profil.toUpperCase() === 'ORG')
      && !this.isAdmin(user);
    console.log('[HeaderComponent] isOrg check:', { username: user.username, roles, profil, isOrg });
    return isOrg;
  }

  isDonateur(user: User | null): boolean {
    if (!user) return false;
    const roles = user.roles || [];
    const profil = user.profil || '';
    // Check if user has USER role or DONATEUR profile
    // We also ensure they are not ADMIN or ORG to strictly follow "only user"
    const isUser = roles.includes('USER') || roles.includes('ROLE_USER') || profil.toUpperCase() === 'DONATEUR';
    return isUser && !this.isAdmin(user) && !this.isOrg(user);
  }

  goToConnexion(event: Event): void {
    event.preventDefault();
    this.router.navigate(['/connexion']).then(success => {
      if (!success) window.location.hash = '/connexion';
    });
  }

  goToInscription(event: Event): void {
    event.preventDefault();
    this.router.navigate(['/inscription']).then(success => {
      if (!success) window.location.hash = '/inscription';
    });
  }

  openDonModal(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/faire-don']);
    } else {
      this.router.navigate(['/connexion'], {
        queryParams: { returnUrl: '/faire-don' }
      });
    }
  }

  private loadNotificationCount(): void {
    this.notificationService.getUnreadCountObservable().subscribe(count => {
      this.notificationCount = count;
    });
    this.notificationService.getUnreadCount().subscribe();
  }
}