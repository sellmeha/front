import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-success-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
    template: `
    <div class="dialog-container">
      <div class="icon-wrapper">
        <mat-icon class="success-icon">check_circle</mat-icon>
      </div>
      <h2 mat-dialog-title>Inscription Réussie !</h2>
      <div mat-dialog-content>
        <p class="message">{{ data.message }}</p>
        <p class="sub-message">Bienvenue dans la communauté Awon.</p>
      </div>
      <div mat-dialog-actions align="center">
        <button mat-flat-button color="primary" (click)="close()" class="action-btn">
          {{ data.buttonText || 'Se connecter' }}
        </button>
      </div>
    </div>
  `,
    styles: [`
    .dialog-container {
      padding: 24px;
      text-align: center;
      background: white;
      border-radius: 20px;
    }
    .icon-wrapper {
      width: 80px;
      height: 80px;
      background: #e0f2f1;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }
    .success-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      color: #009688; /* Teal 500 */
    }
    h2 {
      color: #263238;
      font-weight: 800;
      margin-bottom: 8px;
      font-family: 'Inter', sans-serif;
    }
    .message {
      color: #455a64;
      font-size: 16px;
      margin-bottom: 4px;
      font-weight: 500;
    }
    .sub-message {
      color: #90a4ae;
      font-size: 14px;
      margin-bottom: 24px;
    }
    .action-btn {
      background-color: #009688;
      color: white;
      padding: 24px 48px; /* Bigger button */
      border-radius: 50px;
      font-weight: 700;
      letter-spacing: 0.5px;
      width: 100%;
      font-size: 16px;
    }
  `]
})
export class SuccessDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<SuccessDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { message: string, buttonText?: string }
    ) { }

    close(): void {
        this.dialogRef.close(true);
    }
}
