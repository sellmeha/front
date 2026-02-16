import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Projet {
    id?: string;
    titre: string;
    description: string;
    objectifFinancier: number;
    dateDebut?: string;
    dateFin?: string;
    statut?: string;
    montantRecolte?: number;
    pourcentageProgress?: number;
    budgetAtteint?: boolean;
    image?: string;
    organisationId?: string;
    organisationNom?: string;
    organisationLogo?: string;
    dateCreation?: string;
    dateModification?: string;
}

@Injectable({ providedIn: 'root' })
export class ProjetService {
    private apiUrl = 'http://localhost:8088/api/projets';

    constructor(private http: HttpClient) { }

    createProjet(projet: FormData): Observable<Projet> {
        return this.http.post<Projet>(this.apiUrl, projet);
    }

    getAllProjets(): Observable<Projet[]> {
        return this.http.get<Projet[]>(this.apiUrl);
    }

    getProjetsActifs(): Observable<Projet[]> {
        return this.http.get<Projet[]>(`${this.apiUrl}/actifs`);
    }

    getProjetById(id: string): Observable<Projet> {
        return this.http.get<Projet>(`${this.apiUrl}/${id}`);
    }

    updateProjet(id: string, projet: FormData): Observable<Projet> {
        return this.http.put<Projet>(`${this.apiUrl}/${id}`, projet);
    }

    deleteProjet(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
