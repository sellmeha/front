import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DonService, DonDetailDTO } from '../../../../core/services/don.service';

@Component({
  selector: 'app-last-donors',
  standalone: false,
  templateUrl: './last-donors.html',
  styleUrls: ['./last-donors.css']
})
export class LastDonorsComponent implements OnInit {

  donateurs: DonDetailDTO[] = [];
  loading = true;

  constructor(private donService: DonService) { }

  ngOnInit(): void {
    this.loadLastDonors();
  }

  loadLastDonors() {
    this.donService.getAllDonsFinanciers().subscribe({
      next: (data) => {
        // On prend les 5 derniers pour l'affichage
        this.donateurs = data.slice(-5).reverse();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des donateurs :', err);
        this.loading = false;
      }
    });
  }
}
