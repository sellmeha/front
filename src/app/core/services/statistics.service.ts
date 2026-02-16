import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ImpactStats {
    projectsCount: number;
    donationsCount: number;
    communityCount: number;
    livesImpacted: number;
}

@Injectable({
    providedIn: 'root'
})
export class StatisticsService {
    private apiUrl = 'http://localhost:8088/api/stats';

    constructor(private http: HttpClient) { }

    getImpactStats(): Observable<ImpactStats> {
        return this.http.get<ImpactStats>(`${this.apiUrl}/impact`);
    }
}
