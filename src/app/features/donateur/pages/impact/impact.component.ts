import { Component, OnInit } from '@angular/core';
import { StatisticsService, ImpactStats } from '../../../../core/services/statistics.service';

@Component({
  selector: 'app-impact',
  standalone: false,
  templateUrl: './impact.component.html',
  styleUrls: ['./impact.component.css']
})
export class ImpactComponent implements OnInit {
  stats: ImpactStats | null = null;
  loading = true;

  constructor(private statisticsService: StatisticsService) { }

  ngOnInit() {
    this.statisticsService.getImpactStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading impact stats:', err);
        this.loading = false;
        // Fallback to 0 if error (to avoid showing fake numbers)
        this.stats = {
          projectsCount: 0,
          donationsCount: 0,
          communityCount: 0,
          livesImpacted: 0
        };
      }
    });
  }
}
