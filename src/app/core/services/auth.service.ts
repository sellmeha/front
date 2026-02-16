// src/app/core/services/auth.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError, of } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    token?: string;
    refreshToken?: string;
    username?: string;
    email?: string;
    prenom?: string;
    nom?: string;
    telephone?: string;
    adresse?: string;
    organisationId?: string;
    organisationNom?: string;
    roles?: string[];
    profil?: string;
    error?: string;
}

export interface User {
    username: string;
    email: string;
    prenom?: string;
    nom?: string;
    telephone?: string;
    adresse?: string;
    profil?: string;
    roles?: string[];
    orgId?: string;
    userId?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private isBrowser: boolean;
    private loggedIn$ = new BehaviorSubject<boolean>(false);
    private currentUser$ = new BehaviorSubject<User | null>(null);

    private apiUrl = 'http://localhost:8088/auth';

    constructor(
        @Inject(PLATFORM_ID) platformId: Object,
        private http: HttpClient,
        private router: Router
    ) {
        this.isBrowser = isPlatformBrowser(platformId);

        if (this.isBrowser) {
            const token = this.getToken();
            if (token) {
                this.loggedIn$.next(true);
                this.loadUserFromStorage();
                // Refresh user data on startup to ensure roles are loaded
                this.fetchMe().subscribe({
                    next: (user) => console.log('[AuthService] User session restored:', user.username),
                    error: (err) => {
                        console.warn('[AuthService] Session restoration failed:', err);
                        // Only logout if it's a clear authentication error (401 or 403)
                        if (err.status === 401 || err.status === 403) {
                            console.warn('[AuthService] Unauthorized, logging out...');
                            this.logout();
                        }
                    }
                });
            }
        }
    }

    login(username: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { username, password }).pipe(
            tap(response => {
                if (response.token && this.isBrowser) {
                    localStorage.setItem('access_token', response.token);
                    if (response.refreshToken) {
                        localStorage.setItem('refresh_token', response.refreshToken);
                    }

                    const user: User = {
                        username: response.username || username,
                        email: response.email || (response as any).email || response.username || username,
                        prenom: response.prenom,
                        nom: response.nom,
                        telephone: response.telephone,
                        adresse: response.adresse,
                        roles: response.roles || [],
                        profil: response.profil || '',
                        orgId: response.organisationId || '',
                        userId: ''
                    };

                    localStorage.setItem('user', JSON.stringify(user));
                    this.loggedIn$.next(true);
                    this.currentUser$.next(user);

                    // Fetch full user details immediately after login
                    this.fetchMe().subscribe();
                }
            }),
            catchError(error => {
                console.error('Erreur de connexion:', error);
                return throwError(() => error);
            })
        );
    }

    register(userData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, userData);
    }

    fetchMe(): Observable<User> {
        return this.http.get<any>(`${this.apiUrl}/me`).pipe(
            tap(userData => {
                console.log('🔍 [AuthService] RAW fetchMe response from backend:', userData);
                if (this.isBrowser) {
                    const user: User = {
                        username: userData.username,
                        email: userData.email,
                        prenom: userData.prenom,
                        nom: userData.nom,
                        telephone: userData.telephone,
                        adresse: userData.adresse,
                        profil: userData.profil,
                        roles: userData.roles || [],
                        orgId: userData.orgId,
                        userId: userData.userId
                    };
                    console.log('✅ [AuthService] Mapped user object for app state:', user);
                    (window as any)['debugUser'] = user; // Pour debug
                    localStorage.setItem('user', JSON.stringify(user));
                    this.currentUser$.next(user);
                }
            })
        );
    }

    updateMe(userData: Partial<User>): Observable<User> {
        return this.http.put<any>(`${this.apiUrl}/me`, userData).pipe(
            tap(updatedData => {
                if (this.isBrowser) {
                    const current = this.getUser();
                    const updated = { ...current, ...updatedData } as User;
                    localStorage.setItem('user', JSON.stringify(updated));
                    this.currentUser$.next(updated);
                }
            })
        );
    }

    logout(): void {
        if (this.isBrowser) {
            // Clear local data first to prevent loops
            this.clearAuthData();

            // Optionally try to call backend logout, but don't wait for it
            // and don't let errors prevent logout
            const token = this.getToken();
            if (token) {
                // Call logout silently - if it fails (401), that's fine, we're already logged out locally
                this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
                    next: () => console.log('Déconnexion serveur réussie'),
                    error: (err: any) => {
                        // Silently ignore errors - we're already logged out locally
                        if (err.status !== 401) {
                            console.warn('Erreur déconnexion serveur (ignoré):', err);
                        }
                    }
                });
            }

            this.router.navigate(['/']);
        }
    }

    private clearAuthData(): void {
        if (this.isBrowser) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            this.loggedIn$.next(false);
            this.currentUser$.next(null);
        }
    }

    getToken(): string | null {
        if (!this.isBrowser) return null;
        return localStorage.getItem('access_token');
    }

    getRefreshToken(): string | null {
        if (!this.isBrowser) return null;
        return localStorage.getItem('refresh_token');
    }

    private loadUserFromStorage(): void {
        if (this.isBrowser) {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    this.currentUser$.next(JSON.parse(userStr));
                } catch (e) {
                    this.clearAuthData();
                }
            }
        }
    }

    refreshToken(): Observable<any> {
        const rt = this.getRefreshToken();
        if (!rt) {
            // No refresh token - clear auth data and throw error
            this.clearAuthData();
            return throwError(() => new Error('No refresh token'));
        }

        // Backend expects refresh token in Authorization header or cookie
        return this.http.post(`${this.apiUrl}/refresh`, {}, {
            headers: { 'Authorization': `Bearer ${rt}` }
        }).pipe(
            tap((response: any) => {
                if (response.access_token && this.isBrowser) {
                    localStorage.setItem('access_token', response.access_token);
                }
                if (response.token && this.isBrowser) {
                    localStorage.setItem('access_token', response.token);
                }
            }),
            catchError((error) => {
                // If refresh fails, clear auth data
                this.clearAuthData();
                return throwError(() => error);
            })
        );
    }

    isLoggedIn(): Observable<boolean> {
        return this.loggedIn$.asObservable();
    }

    isAuthenticated(): boolean {
        return this.loggedIn$.value;
    }

    getUser(): User | null {
        return this.currentUser$.value;
    }

    getCurrentUser(): Observable<User | null> {
        return this.currentUser$.asObservable();
    }

    hasRole(role: string): boolean {
        const user = this.getUser();
        return user?.roles?.includes(role) || false;
    }

    hasAnyRole(roles: string[]): boolean {
        const user = this.getUser();
        if (!user?.roles) return false;
        return roles.some(role => user.roles!.includes(role));
    }
}
