// src/app/features/donateur/pages/connexion/connexion.component.ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule, MatIconModule, RouterModule],
  templateUrl: './connexion.component.html',
  styleUrls: ['./connexion.component.css']
})
export class ConnexionComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onSubmit(): void {
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        // Check user role and redirect accordingly
        // Use take(1) to avoid multiple redirects if the user object is updated (e.g. by fetchMe)
        import('rxjs/operators').then(ops => {
          this.authService.getCurrentUser().pipe(ops.take(1)).subscribe(user => {
            console.log('[Connexion] User loaded for redirect:', user);
            const roles = user?.roles || [];
            const profil = (user?.profil || '').toUpperCase();

            if (roles.includes('ADMIN') || roles.includes('ROLE_ADMIN') || profil === 'ADMIN') {
              console.log('[Connexion] Redirecting to admin dashboard');
              this.router.navigate(['/admin/dashboard']);
            } else if (roles.includes('ORG') || roles.includes('ROLE_ORG') || profil === 'ORGANISATEUR') {
              console.log('[Connexion] Redirecting to management dashboard');
              this.router.navigate(['/management']);
            } else {
              console.log('[Connexion] Redirecting to home');
              this.router.navigate(['/']);
            }
          });
        });
      },
      error: (error: any) => {
        // La connexion a échoué
        this.errorMessage = 'Email ou mot de passe incorrect.';
        console.error('Erreur de connexion:', error);
      }
    });
  }
}
