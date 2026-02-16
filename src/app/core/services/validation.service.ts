import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ValidationRequestDTO {
    organisationNom: string;
    organisationDescription: string;
    localisation?: string;
    email?: string;
    telephone?: string;
    siteWeb?: string;
    secteurIds?: string[];
    logoUrl?: string;
    certificateUrl?: string;
}

export interface ValidationRequest {
    id: number;
    utilisateurId: number;
    username?: string;
    email?: string;
    telephone?: string;
    requestedRole: string;
    organisationNom: string;
    organisationDescription: string;
    status: string;
    createdAt: string;
    processedAt?: string;
    processedBy?: number;
    rejectionReason?: string;
    organisationLogoUrl?: string;
    organisationCertificateUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class ValidationService {
    private apiUrl = 'http://localhost:8088/api/validation';

    constructor(private http: HttpClient) { }

    /**
     * Request ORG role validation
     */
    requestValidation(data: ValidationRequestDTO): Observable<any> {
        return this.http.post(`${this.apiUrl}/request`, data);
    }

    /**
     * Get user's own validation requests
     */
    getMyRequests(): Observable<ValidationRequest[]> {
        return this.http.get<ValidationRequest[]>(`${this.apiUrl}/my-requests`);
    }

    /**
     * Get all pending validation requests (ADMIN only)
     */
    getPendingRequests(): Observable<ValidationRequest[]> {
        return this.http.get<ValidationRequest[]>(`${this.apiUrl}/requests`);
    }

    /**
     * Approve validation request (ADMIN only)
     */
    approveRequest(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/approve/${id}`, {});
    }

    /**
     * Reject validation request (ADMIN only)
     */
    rejectRequest(id: number, reason: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/reject/${id}`, { reason }, { withCredentials: true });
    }

    // --- Admin Management ---

    getUsers(): Observable<any[]> {
        return this.http.get<any[]>(`http://localhost:8088/api/admin/users`, { withCredentials: true });
    }

    getOrganisations(): Observable<any[]> {
        return this.http.get<any[]>(`http://localhost:8088/api/admin/organisations`, { withCredentials: true });
    }

    deleteUser(id: number): Observable<any> {
        return this.http.delete(`http://localhost:8088/api/admin/users/${id}`, { withCredentials: true });
    }

    deleteOrganisation(id: string): Observable<any> {
        return this.http.delete(`http://localhost:8088/api/admin/organisations/${id}`, { withCredentials: true });
    }

    /**
     * Update organization status (valide field) - ADMIN only
     */
    updateOrganisationStatus(id: string, valide: boolean): Observable<any> {
        return this.http.put(`http://localhost:8088/api/admin/organisations/${id}/status`,
            { valide },
            { withCredentials: true });
    }

    /**
     * Get dashboard statistics
     */
    getDashboardStats(): Observable<any> {
        return this.http.get(`${this.apiUrl}/stats`, { withCredentials: true });
    }
}
