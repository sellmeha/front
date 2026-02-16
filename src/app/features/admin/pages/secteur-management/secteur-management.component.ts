import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SecteurService, Secteur } from '../../../../core/services/secteur.service';

@Component({
    selector: 'app-secteur-management',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        MatProgressSpinnerModule,
        MatFormFieldModule,
        MatInputModule,
        MatTooltipModule
    ],
    template: `
    <div class="management-container">
      <div class="page-header">
        <div class="header-main">
          <div class="header-icon-box">
            <mat-icon>category</mat-icon>
          </div>
          <div class="header-info">
            <h1 class="animate-fade-in">Gestion des Secteurs</h1>
            <p class="animate-fade-in-delayed">Configuration des domaines d'intervention</p>
          </div>
        </div>
      </div>

      <div class="main-content grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Form Section -->
        <mat-card class="form-card animate-slide-up">
          <mat-card-header>
            <mat-card-title>{{ editingSecteur ? 'Modifier Secteur' : 'Nouveau Secteur' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content class="pt-4">
            <form (ngSubmit)="saveSecteur()">
              <mat-form-field appearance="outline" class="w-full mb-4">
                <mat-label>Nom du secteur</mat-label>
                <input matInput [(ngModel)]="secteurForm.nom" name="nom" required placeholder="Ex: Santé, Éducation...">
                <mat-icon matSuffix>edit</mat-icon>
              </mat-form-field>
              
              <div class="flex gap-2">
                <button mat-flat-button color="accent" type="submit" [disabled]="!secteurForm.nom">
                  <mat-icon class="mr-1">{{ editingSecteur ? 'save' : 'add' }}</mat-icon>
                  {{ editingSecteur ? 'Enregistrer' : 'Ajouter' }}
                </button>
                <button mat-stroked-button type="button" *ngIf="editingSecteur" (click)="cancelEdit()">
                  Annuler
                </button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- List Section -->
        <mat-card class="col-span-1 lg:col-span-2 animate-slide-up-delayed">
          <div class="table-container p-0">
            <div class="loading-overlay" *ngIf="loading">
              <mat-spinner diameter="40" color="accent"></mat-spinner>
            </div>

            <table mat-table [dataSource]="secteurs" class="premium-table">
              <ng-container matColumnDef="nom">
                <th mat-header-cell *matHeaderCellDef> Nom du Secteur </th>
                <td mat-cell *matCellDef="let s"> 
                  <span class="font-bold text-slate-700">{{ s.nom }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="w-24 text-center"> Actions </th>
                <td mat-cell *matCellDef="let s" class="text-center">
                  <div class="flex justify-center gap-2">
                    <button mat-icon-button color="primary" (click)="editSecteur(s)" matTooltip="Modifier">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" (click)="deleteSecteur(s)" matTooltip="Supprimer">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <div class="p-8 text-center" *ngIf="!loading && secteurs.length === 0">
              <mat-icon class="text-slate-300 text-6xl h-auto w-auto mb-4">folder_off</mat-icon>
              <p class="text-slate-500">Aucun secteur configuré.</p>
            </div>
          </div>
        </mat-card>
      </div>
    </div>
  `,
    styles: [`
    .management-container { padding: 40px; max-width: 1400px; margin: 0 auto; }
    
    .page-header { display: flex; align-items: center; margin-bottom: 40px; }
    .header-main { display: flex; align-items: center; gap: 24px; }
    .header-icon-box { 
      width: 64px; height: 64px; 
      background: linear-gradient(135deg, #0d9488 0%, #059669 100%);
      border-radius: 18px; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 20px rgba(13, 148, 136, 0.2);
    }
    .header-icon-box mat-icon { color: white; font-size: 32px; width: 32px; height: 32px; }
    .header-info h1 { margin: 0; font-size: 32px; font-weight: 800; color: #1e293b; }
    .header-info p { margin: 4px 0 0 0; color: #64748b; font-size: 16px; }

    .form-card { border-radius: 24px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
    
    .premium-table { width: 100%; border-radius: 24px; overflow: hidden; }
    .mat-mdc-header-row { background: #f8fafc; }
    .mat-mdc-row { transition: background 0.2s; }
    .mat-mdc-row:hover { background: #f8fafc; }

    .loading-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(255,255,255,0.7); display: flex; align-items: center; justify-content: center; z-index: 10;
    }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-fade-in { animation: fadeIn 0.6s ease forwards; }
    .animate-fade-in-delayed { animation: fadeIn 0.6s 0.2s ease forwards; opacity: 0; }
    .animate-slide-up { animation: slideUp 0.6s 0.3s ease forwards; opacity: 0; }
    .animate-slide-up-delayed { animation: slideUp 0.6s 0.4s ease forwards; opacity: 0; }
  `]
})
export class SecteurManagementComponent implements OnInit {
    secteurs: Secteur[] = [];
    loading = true;
    secteurForm: Secteur = { nom: '' };
    editingSecteur: Secteur | null = null;
    displayedColumns: string[] = ['nom', 'actions'];

    constructor(private secteurService: SecteurService) { }

    ngOnInit() {
        this.loadSecteurs();
    }

    loadSecteurs() {
        this.loading = true;
        this.secteurService.getSecteurs().subscribe({
            next: (data) => {
                this.secteurs = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Erreur chargement secteurs:', err);
                this.loading = false;
            }
        });
    }

    saveSecteur() {
        if (this.editingSecteur && this.editingSecteur.id) {
            this.secteurService.updateSecteur(this.editingSecteur.id, this.secteurForm).subscribe({
                next: () => {
                    this.loadSecteurs();
                    this.cancelEdit();
                }
            });
        } else {
            this.secteurService.createSecteur(this.secteurForm).subscribe({
                next: () => {
                    this.loadSecteurs();
                    this.secteurForm = { nom: '' };
                }
            });
        }
    }

    editSecteur(s: Secteur) {
        this.editingSecteur = s;
        this.secteurForm = { ...s };
    }

    cancelEdit() {
        this.editingSecteur = null;
        this.secteurForm = { nom: '' };
    }

    deleteSecteur(s: Secteur) {
        if (confirm(`Supprimer le secteur "${s.nom}" ?`)) {
            if (s.id) {
                this.secteurService.deleteSecteur(s.id).subscribe({
                    next: () => this.loadSecteurs()
                });
            }
        }
    }
}
