import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { map, take, switchMap, filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.authService.isLoggedIn().pipe(
      take(1),
      switchMap(isLoggedIn => {
        if (!isLoggedIn) {
          this.router.navigate(['/connexion'], {
            queryParams: { returnUrl: state.url }
          });
          return of(false);
        }

        const requiredRoles = route.data['roles'] as string[];
        if (!requiredRoles || requiredRoles.length === 0) {
          return of(true);
        }

        // Wait for currentUser$ to have roles (or timeout/fail)
        return this.authService.getCurrentUser().pipe(
          filter(user => {
            if (!user) return false;
            // If the route requires roles, wait until roles are loaded
            if (requiredRoles && requiredRoles.length > 0) {
              return !!user.roles && user.roles.length > 0;
            }
            return true;
          }),
          take(1),
          map(user => {
            const roles = user!.roles || [];
            const profil = user!.profil || '';

            const hasRole = requiredRoles.some(role =>
              roles.includes(role) ||
              roles.includes(`ROLE_${role}`) ||
              profil.toUpperCase() === role ||
              (role === 'ORG' && profil.toUpperCase() === 'ORGANISATEUR')
            );

            console.log(`[AuthGuard] Access check for ${user!.username}:`, {
              requiredRoles,
              userRoles: roles,
              userProfil: profil,
              hasRole
            });

            if (!hasRole) {
              this.router.navigate(['/unauthorized']);
              return false;
            }
            return true;
          })
        );
      })
    );
  }
}

/**
 * Guard pour empêcher l'accès aux pages de login quand déjà connecté
 */
@Injectable({ providedIn: 'root' })
export class NoAuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(): Observable<boolean> {
    return this.authService.isLoggedIn().pipe(
      take(1),
      map(isLoggedIn => {
        if (isLoggedIn) {
          this.router.navigate(['/']);
          return false;
        }
        return true;
      })
    );
  }
}