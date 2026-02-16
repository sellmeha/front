import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Organisation {
    id?: string;
    nom: string;
    description?: string;
    localisation?: string;
    logo?: string;
    telephone?: string;
    siteWeb?: string;
    email?: string;
    statutVerifie?: boolean;
    valide?: boolean;
    typeFichier?: string;
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrganisationService {
    private apiUrl = 'http://localhost:8088/api/organisations';

    constructor(private http: HttpClient) { }

    getOrganisations(): Observable<Organisation[]> {
        return this.http.get<Organisation[]>(this.apiUrl);
    }

    getOrganisationById(id: string): Observable<Organisation> {
        return this.http.get<Organisation>(`${this.apiUrl}/${id}`);
    }

    /**
     * Get current user's organization (for ORG users)
     */
    getMyOrganisation(): Observable<Organisation> {
        return this.http.get<Organisation>(`${this.apiUrl}/me`, { withCredentials: true });
    }

    /**
     * Update current user's organization (for ORG users)
     */
    updateMyOrganisation(data: Partial<Organisation>, logoFile?: File): Observable<Organisation> {
        const formData = new FormData();

        if (data.nom) formData.append('nom', data.nom);
        if (data.description !== undefined) formData.append('description', data.description || '');
        if (data.localisation !== undefined) formData.append('localisation', data.localisation || '');
        if (data.telephone !== undefined) formData.append('telephone', data.telephone || '');
        if (data.siteWeb !== undefined) formData.append('siteWeb', data.siteWeb || '');
        if (data.email !== undefined) formData.append('email', data.email || '');
        if (logoFile) formData.append('logo', logoFile);

        return this.http.put<Organisation>(`${this.apiUrl}/me`, formData, { withCredentials: true });
    }
}
