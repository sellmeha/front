import { Component, signal } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('inf-donateur');

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        console.log('🛣️ [Router] Navigation ended:', event.urlAfterRedirects);
      } else if ((event as any).url) {
        console.log(`🛣️ [Router] Event: ${event.constructor.name} for ${(event as any).url}`);
      }
      if ((event as any).error) {
        console.error('❌ [Router] Error:', (event as any).error);
      }
      if ((event as any).reason) {
        console.warn('⚠️ [Router] Cancelled reason:', (event as any).reason);
      }
    });
  }
}