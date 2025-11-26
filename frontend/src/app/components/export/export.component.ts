import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SpendingsService } from '../../services/spendings.service';

@Component({
  selector: 'app-export',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="export-container">
      <header class="header">
        <h1>Export Spendings to CSV</h1>
        <button class="btn btn-secondary" (click)="goBack()">Back to Spendings</button>
      </header>

      <div class="content">
        <div class="export-section">
          <h2>Select Export Range</h2>

          <!-- Current Month Option -->
          <div class="export-option">
            <h3>Current Month</h3>
            <p>Export all spendings from the current month</p>
            <button
              class="btn btn-primary"
              (click)="exportCurrentMonth()"
              [disabled]="loading"
            >
              {{ loading ? 'Exporting...' : 'Export Current Month' }}
            </button>
          </div>

          <div class="divider">OR</div>

          <!-- Custom Range Option -->
          <div class="export-option">
            <h3>Custom Date Range</h3>
            <form [formGroup]="exportForm" (ngSubmit)="exportCustomRange()">
              <div class="date-range">
                <div class="form-group">
                  <label for="startDate">Start Date</label>
                  <input
                    type="date"
                    id="startDate"
                    formControlName="startDate"
                    class="form-control"
                  />
                </div>

                <div class="form-group">
                  <label for="endDate">End Date</label>
                  <input
                    type="date"
                    id="endDate"
                    formControlName="endDate"
                    class="form-control"
                  />
                </div>
              </div>

              <div class="error-message" *ngIf="errorMessage">
                {{ errorMessage }}
              </div>

              <div class="success-message" *ngIf="successMessage">
                {{ successMessage }}
              </div>

              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="loading || exportForm.invalid"
              >
                {{ loading ? 'Exporting...' : 'Export Custom Range' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .export-container {
      min-height: 100vh;
      background-color: #f5f5f5;
    }

    .header {
      background-color: #4CAF50;
      color: white;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header h1 {
      margin: 0;
      font-size: 1.5rem;
    }

    .content {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }

    .export-section {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    h2 {
      margin-top: 0;
      color: #333;
      margin-bottom: 2rem;
      text-align: center;
    }

    .export-option {
      margin-bottom: 2rem;
      padding: 1.5rem;
      border: 2px solid #e9ecef;
      border-radius: 8px;
    }

    .export-option h3 {
      margin-top: 0;
      color: #4CAF50;
      margin-bottom: 0.5rem;
    }

    .export-option p {
      color: #666;
      margin-bottom: 1rem;
    }

    .divider {
      text-align: center;
      margin: 2rem 0;
      color: #999;
      font-weight: bold;
      position: relative;
    }

    .divider::before,
    .divider::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 40%;
      height: 1px;
      background-color: #ddd;
    }

    .divider::before {
      left: 0;
    }

    .divider::after {
      right: 0;
    }

    .date-range {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1.5rem;

      @media (max-width: 600px) {
        grid-template-columns: 1fr;
      }
    }

    .form-group {
      label {
        display: block;
        margin-bottom: 0.5rem;
        color: #555;
        font-weight: 500;
      }
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #4CAF50;
    }

    .error-message {
      color: #dc3545;
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }

    .success-message {
      color: #155724;
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
      width: 100%;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #4CAF50;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #45a049;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
      width: auto;
    }

    .btn-secondary:hover {
      background-color: #5a6268;
    }
  `]
})
export class ExportComponent {
  exportForm: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private spendingsService: SpendingsService,
    private router: Router
  ) {
    // Set default dates to current month
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    this.exportForm = this.fb.group({
      startDate: [this.formatDate(firstDay), Validators.required],
      endDate: [this.formatDate(lastDay), Validators.required]
    });
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  exportCurrentMonth(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.spendingsService.exportCurrentMonth().subscribe({
      next: (blob) => {
        this.downloadFile(blob);
        this.successMessage = 'Export completed successfully!';
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to export spendings';
        this.loading = false;
      }
    });
  }

  exportCustomRange(): void {
    if (this.exportForm.valid) {
      const { startDate, endDate } = this.exportForm.value;

      // Validate date range
      if (new Date(startDate) > new Date(endDate)) {
        this.errorMessage = 'Start date must be before end date';
        return;
      }

      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.spendingsService.exportToCSV(startDate, endDate).subscribe({
        next: (blob) => {
          this.downloadFile(blob);
          this.successMessage = 'Export completed successfully!';
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = 'Failed to export spendings';
          this.loading = false;
        }
      });
    }
  }

  private downloadFile(blob: Blob): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fncp_spendings_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  goBack(): void {
    this.router.navigate(['/spendings']);
  }
}
