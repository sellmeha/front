// src/app/core/services/don.service.ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DonFinancier {
    nom?: string;
    prenom?: string;
    email?: string;
    telephone?: string;
    date?: string; // Frontend uses 'date', will be mapped to 'dateDon' in backend
    dateDon?: string; // Backend field name
    typeDon?: string;
    montantFinancier?: number;
    modePaiement?: string;
    projetId?: number | null;
    activiteId?: string | null;
    organisationId?: string | null;
}

export interface DonDetailDTO {
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
    date: string;
    typeDon: string;
    montant?: number;
    evenement?: string;
    lieu?: string;
    typeNature?: string;
    quantite?: number;
    typeLien?: string;
    nombreBeneficiaires?: number;
    details?: string;

    // Nouveaux champs pour le dashboard
    projetTitre?: string;
    activiteTitre?: string;
    objectifFinancier?: number;
    montantCollecte?: number;
    projetImage?: string;
    activiteImage?: string;
    organisationImage?: string;
}

@Injectable({ providedIn: 'root' })
export class DonService {
    private isBrowser: boolean;
    private apiUrl = 'http://localhost:8088/api/dons-financiers';

    constructor(
        @Inject(PLATFORM_ID) platformId: Object,
        private http: HttpClient
    ) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    /**
     * Create a new financial donation
     */
    createDonFinancier(don: DonFinancier): Observable<DonDetailDTO> {
        return this.http.post<DonDetailDTO>(this.apiUrl, don);
    }

    /**
     * Get all financial donations
     */
    getAllDonsFinanciers(): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(this.apiUrl);
    }

    /**
     * Get a financial donation by ID
     */
    getDonFinancierById(id: string): Observable<DonDetailDTO> {
        return this.http.get<DonDetailDTO>(`${this.apiUrl}/${id}`);
    }

    /**
     * Get financial donations by project
     */
    getDonsFinanciersByProjet(projetId: number): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(`${this.apiUrl}/projet/${projetId}`);
    }

    /**
     * Get financial donations by activity
     */
    getDonsFinanciersByActivite(activiteId: string): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(`${this.apiUrl}/activite/${activiteId}`);
    }

    /**
     * Get financial donations by organisation
     */
    getDonsFinanciersByOrganisation(organisationId: string): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(`${this.apiUrl}/organisation/${organisationId}`);
    }

    /**
     * Get total amount by project
     */
    getTotalMontantByProjet(projetId: number): Observable<number> {
        return this.http.get<number>(`${this.apiUrl}/total/${projetId}`);
    }

    /**
     * Get all donations for an organization (projects + activities + direct)
     */
    getAllDonsForOrganisation(organisationId: string): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(`${this.apiUrl}/organisation/${organisationId}/all`);
    }

    /**
     * Get total amount of donations for an organization
     */
    getTotalMontantForOrganisation(organisationId: string): Observable<number> {
        return this.http.get<number>(`${this.apiUrl}/organisation/${organisationId}/total`);
    }

    /**
     * Update a financial donation
     */
    updateDonFinancier(id: string, don: DonFinancier): Observable<DonDetailDTO> {
        return this.http.put<DonDetailDTO>(`${this.apiUrl}/${id}`, don);
    }

    /**
     * Delete a financial donation
     */
    deleteDonFinancier(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    /**
     * Get donations by donor email
     */
    getDonsByEmail(email: string): Observable<DonDetailDTO[]> {
        return this.http.get<DonDetailDTO[]>(`${this.apiUrl}/email/${email}`);
    }
}
