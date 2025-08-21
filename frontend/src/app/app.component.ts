import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadDatasetComponent } from './components/upload-dataset/upload-dataset.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, UploadDatasetComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <div class="logo-section">
            <h1 class="app-title">IntelliInspect</h1>
            <p class="app-subtitle">Intelligent Inspection System</p>
          </div>
          <div class="brand-section">
            <span class="brand-text">ABB</span>
          </div>
        </div>
      </header>

      <main class="app-main">
        <app-upload-dataset></app-upload-dataset>
      </main>

      <footer class="app-footer">
        <div class="footer-content">
          <span class="footer-text">ENGINEERED TO OUTRUN</span>
          <span class="footer-brand">IntelliInspect POC</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .app-header {
      background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
      color: white;
      padding: 20px 0;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo-section h1 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(45deg, #fff, #ecf0f1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .app-subtitle {
      margin: 5px 0 0 0;
      font-size: 1.1rem;
      opacity: 0.9;
      font-weight: 300;
    }

    .brand-section {
      background: rgba(255, 255, 255, 0.1);
      padding: 15px 25px;
      border-radius: 25px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .brand-text {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: 2px;
    }

    .app-main {
      flex: 1;
      padding: 40px 20px;
    }

    .app-footer {
      background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
      color: white;
      padding: 20px 0;
      text-align: center;
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .footer-text {
      font-size: 1.1rem;
      font-weight: 600;
      letter-spacing: 1px;
    }

    .footer-brand {
      font-size: 1.2rem;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.1);
      padding: 8px 16px;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        text-align: center;
        gap: 20px;
      }

      .logo-section h1 {
        font-size: 2rem;
      }

      .footer-content {
        flex-direction: column;
        gap: 15px;
      }
    }
  `]
})
export class AppComponent {
  title = 'IntelliInspect';
}
