import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true, // ✅ obligatoire pour standalone
  imports: [CommonModule, FormsModule, MatIconModule, RouterModule], // ✅ pour utiliser ngModel, *ngIf, *ngFor
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  email: string = '';
  password: string = '';

  onLogin() {
    if (this.email && this.password) {
      console.log('Email:', this.email);
      console.log('Mot de passe:', this.password);
      alert('Connexion réussie ✅');
    } else {
      alert('Veuillez remplir tous les champs ❌');
    }
  }
}

