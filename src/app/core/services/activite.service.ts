import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Activite {
    id?: string;
    titre: string;
    description?: string;
    dateDebut: string;
    dateFin?: string;
    latitude: number;
    longitude: number;
    organisationId?: string;
    organisationNom?: string;
    organisationLogo?: string;
    image?: string;
    objectifFinancier?: number;
}

@Injectable({ providedIn: 'root' })
export class ActiviteService {
    private apiUrl = 'http://localhost:8088/api/activites';

    constructor(private http: HttpClient) { }

    createActivite(formData: FormData): Observable<Activite> {
        return this.http.post<Activite>(this.apiUrl, formData);
    }

    listByOrganisationId(orgId: string): Observable<Activite[]> {
        return this.http.get<Activite[]>(this.apiUrl);
    }

    getPublicActivites(): Observable<Activite[]> {
        return this.http.get<Activite[]>(`${this.apiUrl}/public`);
    }

    updateActivite(id: string, formData: FormData): Observable<Activite> {
        return this.http.put<Activite>(`${this.apiUrl}/${id}`, formData);
    }

    deleteActivite(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    getDonsParActivite(activiteId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${activiteId}/dons`);
    }
}
