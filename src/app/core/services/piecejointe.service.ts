import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PiecejointeDTO {
  id: string;
  nomFichier: string;
  typeFichier: string;
  url: string;
  dateAjout: string;
  donId?: string;
  activiteId?: string;
  utilisateurId?: string;
}

@Injectable({ providedIn: 'root' })
export class PiecejointeService {
  private apiUrl = 'http://localhost:8088/api/piecesjointes';

  constructor(private http: HttpClient) { }

  upload(file: File, typeFichier: string, utilisateurId?: string, organisationId?: string): Observable<PiecejointeDTO> {
    const form = new FormData();
    form.append('file', file);
    form.append('typeFichier', typeFichier);
    if (utilisateurId) form.append('utilisateurId', String(utilisateurId));
    if (organisationId) form.append('organisationId', organisationId);
    return this.http.post<PiecejointeDTO>(`${this.apiUrl}/upload`, form, { withCredentials: true });
  }
}

