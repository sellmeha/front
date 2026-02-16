import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-don-modal',
  standalone: true, // ✅ obligatoire
  imports: [CommonModule, ReactiveFormsModule, MatIcon], // ✅ nécessaire pour *ngIf, formGroup...
  templateUrl: './don-modal.component.html',
  styleUrls: ['./don-modal.component.css']
})
export class DonModalComponent {
  donForm: FormGroup;

  constructor(private fb: FormBuilder, private dialogRef: MatDialogRef<DonModalComponent>) {
    this.donForm = this.fb.group({
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      montant: ['', [Validators.required, Validators.min(1)]],
      typeDon: ['financier', Validators.required]
    });
  }

  validerDon() {
    if (this.donForm.valid) {
      console.log('Don soumis :', this.donForm.value);
      alert('Merci pour votre don (simulation) !');
      this.dialogRef.close();
    } else {
      this.donForm.markAllAsTouched();
    }
  }

  fermer() {
    this.dialogRef.close();
  }
}
