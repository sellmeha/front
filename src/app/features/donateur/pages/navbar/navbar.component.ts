// src/app/features/donateur/pages/navbar/navbar.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class Navbar implements OnInit {
  isDropdownOpen: boolean = false;
  isLoggedIn: boolean = false;
  userName: string = '';
  userInitials: string = '';

  constructor(private router: Router, private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.isLoggedIn().subscribe(loggedIn => {
      this.isLoggedIn = loggedIn;
    });

    this.authService.getCurrentUser().subscribe((user: User | null) => {
      if (user) {
        this.userName = user.username || user.email || 'User';
        this.userInitials = this.userName.charAt(0).toUpperCase();
      }
    });
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/connexion']);
  }
}
