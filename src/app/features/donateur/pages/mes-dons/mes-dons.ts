import { Component, OnInit } from '@angular/core';
import { DonService, DonDetailDTO } from '../../../../core/services/don.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-mes-dons',
  standalone: false,
  templateUrl: './mes-dons.html',
  styleUrls: ['./mes-dons.css']
})
export class MesDons implements OnInit {
  mesDons: DonDetailDTO[] = [];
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
      this.loadMyDons();
    } else {
      this.loading = false;
    }
  }

  loadMyDons() {
    if (!this.userEmail) return;

    this.donService.getDonsByEmail(this.userEmail).subscribe({
      next: (data) => {
        this.mesDons = data.reverse();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de mes dons :', err);
        this.loading = false;
      }
    });
  }

  getCoverImage(don: DonDetailDTO): string | null {
    const imageUrl = don.projetImage || don.activiteImage || don.organisationImage;
    if (!imageUrl) return null;

    // If it's already an absolute URL, return it
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }

    // Determine the correct subdirectory
    let subDir = 'images';
    if (don.projetImage) subDir = 'projets';
    else if (don.activiteImage) subDir = 'activites';
    else if (don.organisationImage) subDir = 'logos';

    // Prepend the backend URL and subdirectory
    return `http://localhost:8088/uploads/${subDir}/${imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl}`;
  }
}
