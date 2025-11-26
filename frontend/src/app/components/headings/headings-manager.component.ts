import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeadingsService } from '../../services/headings.service';
import { PredefinedHeading } from '../../models/heading.model';

@Component({
  selector: 'app-headings-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="headings-container">
      <header class="header">
        <h1>Manage Predefined Headings</h1>
        <button class="btn btn-secondary" (click)="goBack()">Back to Spendings</button>
      </header>

      <div class="content">
        <!-- Add Heading Form -->
        <div class="form-section">
          <h2>Add New Heading</h2>
          <form [formGroup]="headingForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="heading">Heading Name</label>
              <input
                type="text"
                id="heading"
                formControlName="heading"
                class="form-control"
                placeholder="Enter heading name"
              />
            </div>

            <div class="error-message" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>

            <div class="success-message" *ngIf="successMessage">
              {{ successMessage }}
            </div>

            <button type="submit" class="btn btn-primary" [disabled]="loading">
              {{ loading ? 'Adding...' : 'Add Heading' }}
            </button>
          </form>
        </div>

        <!-- Headings List -->
        <div class="list-section">
          <h2>Your Predefined Headings</h2>

          <div *ngIf="loadingList" class="loading">Loading...</div>

          <div *ngIf="!loadingList && headings.length === 0" class="empty-message">
            No predefined headings yet. Add your first one!
          </div>

          <div *ngIf="!loadingList && headings.length > 0" class="headings-list">
            <div class="heading-item" *ngFor="let heading of headings">
              <div class="heading-name">{{ heading.heading }}</div>
              <button
                class="btn-delete"
                (click)="deleteHeading(heading.id)"
                title="Delete"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .headings-container {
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

    .form-section,
    .list-section {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }

    h2 {
      margin-top: 0;
      color: #333;
      margin-bottom: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #555;
      font-weight: 500;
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
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #4CAF50;
      color: white;
      width: 100%;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #45a049;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #5a6268;
    }

    .loading {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .empty-message {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    .headings-list {
      .heading-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        margin-bottom: 0.5rem;
        transition: background-color 0.2s;
      }

      .heading-item:hover {
        background-color: #f9f9f9;
      }

      .heading-name {
        font-weight: 500;
        color: #333;
      }

      .btn-delete {
        background-color: #dc3545;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        cursor: pointer;
        transition: background-color 0.3s;
      }

      .btn-delete:hover {
        background-color: #c82333;
      }
    }
  `]
})
export class HeadingsManagerComponent implements OnInit {
  headingForm: FormGroup;
  headings: PredefinedHeading[] = [];
  loading = false;
  loadingList = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private headingsService: HeadingsService,
    private router: Router
  ) {
    this.headingForm = this.fb.group({
      heading: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadHeadings();
  }

  loadHeadings(): void {
    this.loadingList = true;
    this.headingsService.getAllHeadings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.headings = response.data;
        }
        this.loadingList = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load headings';
        this.loadingList = false;
      }
    });
  }

  onSubmit(): void {
    if (this.headingForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      this.headingsService.createHeading(this.headingForm.value).subscribe({
        next: (response) => {
          if (response.success) {
            this.successMessage = 'Heading added successfully!';
            this.headingForm.reset();
            this.loadHeadings();
          }
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = error.error?.error || 'Failed to add heading';
          this.loading = false;
        }
      });
    }
  }

  deleteHeading(id: number): void {
    if (confirm('Are you sure you want to delete this heading?')) {
      this.headingsService.deleteHeading(id).subscribe({
        next: (response) => {
          if (response.success) {
            this.successMessage = 'Heading deleted successfully!';
            this.loadHeadings();
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to delete heading';
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/spendings']);
  }
}
