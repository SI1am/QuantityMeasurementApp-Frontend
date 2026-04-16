import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <header class="header">
      <div class="logo">
        <h1>QM App</h1>
      </div>
      <nav>
        <a routerLink="/converter" routerLinkActive="active">Converter</a>
        <a routerLink="/operations" routerLinkActive="active">Operations</a>
        <a routerLink="/history" routerLinkActive="active">History</a>
        
        @if (authService.currentUser()) {
          <div class="user-info">
            <span>{{ authService.currentUser()?.name }}</span>
            <button (click)="logout()">Logout</button>
          </div>
        } @else {
          <button class="login-btn" (click)="showAuthModal = true">Login / Sign In</button>
        }
      </nav>
    </header>
    
    <main>
      <router-outlet />
    </main>
    
    @if (showAuthModal) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <span class="close" (click)="closeModal()">&times;</span>
          
          @if (!isSignup) {
            <h3>Login</h3>
            <form (submit)="login($event)">
              <input type="email" [(ngModel)]="loginEmail" name="email" placeholder="Email" required>
              <input type="password" [(ngModel)]="loginPassword" name="password" placeholder="Password" required>
              <button type="submit" class="btn-primary">Login</button>
            </form>
            <p class="auth-switch">
              Don't have an account? <a (click)="isSignup = true">Sign Up</a>
            </p>
          } @else {
            <h3>Sign Up</h3>
            <form (submit)="signup($event)">
              <input type="text" [(ngModel)]="signupName" name="name" placeholder="Name" required>
              <input type="email" [(ngModel)]="signupEmail" name="email" placeholder="Email" required>
              <input type="password" [(ngModel)]="signupPassword" name="password" placeholder="Password" required>
              <button type="submit" class="btn-primary">Sign Up</button>
            </form>
            <p class="auth-switch">
              Already have an account? <a (click)="isSignup = false">Login</a>
            </p>
          }
          
          @if (errorMessage) {
            <p class="error">{{ errorMessage }}</p>
          }
        </div>
      </div>
    }
    
    @if (toastMessage) {
      <div class="toast" [class]="'toast-' + toastType">{{ toastMessage }}</div>
    }
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2rem;
      background: white;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    
    .logo h1 {
      color: #4f46e5;
      font-size: 1.5rem;
    }
    
    nav {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }
    
    nav a {
      color: #64748b;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      transition: all 0.2s;
    }
    
    nav a:hover, nav a.active {
      color: #4f46e5;
      background: rgba(79, 70, 229, 0.1);
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1rem;
      background: rgba(79, 70, 229, 0.1);
      border-radius: 2rem;
    }
    
    .login-btn {
      padding: 0.5rem 1rem;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
    }
    
    main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    
    .modal-content {
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      width: 90%;
      max-width: 400px;
      position: relative;
    }
    
    .close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      font-size: 1.5rem;
      cursor: pointer;
    }
    
    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1rem;
    }
    
    input {
      padding: 0.75rem;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
    }
    
    .btn-primary {
      padding: 0.75rem;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
    }
    
    .auth-switch {
      text-align: center;
      margin-top: 1rem;
      color: #64748b;
    }
    
    .auth-switch a {
      color: #4f46e5;
      cursor: pointer;
    }
    
    .error {
      color: #ef4444;
      text-align: center;
      margin-top: 1rem;
    }
    
    .toast {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      padding: 1rem 1.5rem;
      border-radius: 0.5rem;
      color: white;
      z-index: 10000;
    }
    
    .toast-success { background: #10b981; }
    .toast-error { background: #ef4444; }
    .toast-info { background: #4f46e5; }
  `]
})
export class App {
  showAuthModal = false;
  isSignup = false;
  
  loginEmail = '';
  loginPassword = '';
  signupName = '';
  signupEmail = '';
  signupPassword = '';
  
  errorMessage = '';
  toastMessage = '';
  toastType = 'info';
  
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}
  
  login(e: Event): void {
    e.preventDefault();
    this.authService.login({ email: this.loginEmail, password: this.loginPassword }).subscribe({
      next: (res) => {
        this.authService.handleAuthSuccess(res);
        this.closeModal();
        this.showToast(`Welcome, ${res.name}!`, 'success');
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Login failed';
      }
    });
  }
  
  signup(e: Event): void {
    e.preventDefault();
    this.authService.signup({
      name: this.signupName,
      email: this.signupEmail,
      password: this.signupPassword
    }).subscribe({
      next: (res) => {
        this.authService.handleAuthSuccess(res);
        this.closeModal();
        this.showToast(`Welcome, ${res.name}!`, 'success');
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Signup failed';
      }
    });
  }
  
  logout(): void {
    this.authService.logout();
    this.showToast('Logged out successfully', 'success');
    this.router.navigate(['/converter']);
  }
  
  closeModal(): void {
    this.showAuthModal = false;
    this.errorMessage = '';
    this.loginEmail = '';
    this.loginPassword = '';
    this.signupName = '';
    this.signupEmail = '';
    this.signupPassword = '';
  }
  
  showToast(message: string, type: string): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 3000);
  }
}
