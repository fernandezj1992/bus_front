import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">Sistema de Buses</div>
      <div class="navbar-links">
        <a routerLink="/buses" routerLinkActive="active">Buses</a>
        <a routerLink="/viajes" routerLinkActive="active">Viajes</a>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #1a237e;
      color: white;
      padding: 0 2rem;
      height: 56px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .navbar-brand { font-size: 1.25rem; font-weight: 700; }
    .navbar-links { display: flex; gap: 0.5rem; }
    .navbar-links a {
      color: rgba(255,255,255,0.8);
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-weight: 500;
      transition: all 0.2s;
    }
    .navbar-links a:hover { background: rgba(255,255,255,0.1); color: white; }
    .navbar-links a.active { background: rgba(255,255,255,0.2); color: white; }
  `]
})
export class NavbarComponent {}
