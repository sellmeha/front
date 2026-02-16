import { Component, OnInit } from '@angular/core';
import { DonService, DonDetailDTO } from '../../../../core/services/don.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-historique-don',
  standalone: false,
  templateUrl: './historique-don.html',
  styleUrl: './historique-don.css'
})
export class HistoriqueDon implements OnInit {
  historique: DonDetailDTO[] = [];
  loading = true;
  userEmail: string | null = null;

  constructor(
    private donService: DonService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userEmail = user.email;
      this.loadHistorique();
    } else {
      this.loading = false;
    }
  }

  loadHistorique() {
    if (!this.userEmail) return;

    this.donService.getDonsByEmail(this.userEmail).subscribe({
      next: (data) => {
        this.historique = data.reverse();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de l\'historique :', err);
        this.loading = false;
      }
    });
  }

  getTypeBadgeClass(type: string): string {
    switch (type?.toUpperCase()) {
      case 'FINANCIER': return 'badge-finance';
      case 'NATURE': return 'badge-nature';
      case 'EVENEMENTIEL': return 'badge-event';
      case 'PARRAINAGE': return 'badge-parrainage';
      default: return 'badge-default';
    }
  }
}
