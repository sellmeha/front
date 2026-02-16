import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Secteur {
    id?: string;
    nom: string;
}

@Injectable({
    providedIn: 'root'
})
export class SecteurService {
    private apiUrl = 'http://localhost:8088/api/secteurs';

    constructor(private http: HttpClient) { }

    getSecteurs(): Observable<Secteur[]> {
        return this.http.get<Secteur[]>(this.apiUrl, { withCredentials: true });
    }

    getSecteurById(id: string): Observable<Secteur> {
        return this.http.get<Secteur>(`${this.apiUrl}/${id}`);
    }

    createSecteur(secteur: Secteur): Observable<Secteur> {
        return this.http.post<Secteur>(this.apiUrl, secteur);
    }

    updateSecteur(id: string, secteur: Secteur): Observable<Secteur> {
        return this.http.put<Secteur>(`${this.apiUrl}/${id}`, secteur);
    }

    deleteSecteur(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
