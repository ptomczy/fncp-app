import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SpendingsService } from '../../services/spendings.service';
import { HeadingsService } from '../../services/headings.service';
import { AuthService } from '../../services/auth.service';
import { Spending, SpendingCreate } from '../../models/spending.model';
import { PredefinedHeading } from '../../models/heading.model';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-spendings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './spendings.component.html',
  styleUrls: ['./spendings.component.scss']
})
export class SpendingsComponent implements OnInit {
  spendingForm: FormGroup;
  spendings: Spending[] = [];
  predefinedHeadings: PredefinedHeading[] = [];
  selectedDate: string = '';
  loading = false;
  errorMessage = '';
  successMessage = '';
  editingSpending: Spending | null = null;
  useCustomHeading = false;
  isWeb = !Capacitor.isNativePlatform();

  constructor(
    private fb: FormBuilder,
    private spendingsService: SpendingsService,
    private headingsService: HeadingsService,
    private authService: AuthService,
    private router: Router
  ) {
    this.spendingForm = this.fb.group({
      heading: ['', Validators.required],
      customHeading: [''],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      date: [this.getTodayString(), Validators.required]
    });

    // Set default date
    this.selectedDate = this.getTodayString();
  }

  ngOnInit(): void {
    this.loadPredefinedHeadings();
    this.loadSpendingsByDate();
  }

  getTodayString(): string {
    return new Date().toISOString().split('T')[0];
  }

  loadPredefinedHeadings(): void {
    this.headingsService.getAllHeadings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.predefinedHeadings = response.data;
        }
      },
      error: (error) => {
        console.error('Failed to load predefined headings:', error);
      }
    });
  }

  loadSpendingsByDate(): void {
    this.loading = true;
    this.spendingsService.getSpendingsByDate(this.selectedDate).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.spendings = response.data;
        }
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load spendings';
        this.loading = false;
      }
    });
  }

  onDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedDate = input.value;
    this.loadSpendingsByDate();
  }

  toggleHeadingMode(): void {
    this.useCustomHeading = !this.useCustomHeading;
    if (this.useCustomHeading) {
      this.spendingForm.get('heading')?.clearValidators();
      this.spendingForm.get('customHeading')?.setValidators(Validators.required);
    } else {
      this.spendingForm.get('heading')?.setValidators(Validators.required);
      this.spendingForm.get('customHeading')?.clearValidators();
    }
    this.spendingForm.get('heading')?.updateValueAndValidity();
    this.spendingForm.get('customHeading')?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.spendingForm.valid) {
      const heading = this.useCustomHeading
        ? this.spendingForm.value.customHeading
        : this.spendingForm.value.heading;

      const spendingData: SpendingCreate = {
        heading: heading,
        amount: parseFloat(this.spendingForm.value.amount),
        date: this.spendingForm.value.date
      };

      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      if (this.editingSpending) {
        // Update existing spending
        this.spendingsService.updateSpending(this.editingSpending.id, spendingData).subscribe({
          next: (response) => {
            if (response.success) {
              this.successMessage = 'Spending updated successfully!';
              this.loadSpendingsByDate();
              this.resetForm();
            }
            this.loading = false;
          },
          error: (error) => {
            this.errorMessage = 'Failed to update spending';
            this.loading = false;
          }
        });
      } else {
        // Create new spending
        this.spendingsService.createSpending(spendingData).subscribe({
          next: (response) => {
            if (response.success) {
              this.successMessage = 'Spending created successfully!';
              this.loadSpendingsByDate();
              this.resetForm();
            }
            this.loading = false;
          },
          error: (error) => {
            this.errorMessage = 'Failed to create spending';
            this.loading = false;
          }
        });
      }
    } else {
      Object.keys(this.spendingForm.controls).forEach(key => {
        this.spendingForm.get(key)?.markAsTouched();
      });
    }
  }

  editSpending(spending: Spending): void {
    this.editingSpending = spending;

    // Check if the heading exists in predefined headings
    const isPredefined = this.predefinedHeadings.some(h => h.heading === spending.heading);

    if (isPredefined) {
      this.useCustomHeading = false;
      this.spendingForm.patchValue({
        heading: spending.heading,
        customHeading: '',
        amount: spending.amount,
        date: new Date(spending.date).toISOString().split('T')[0]
      });
    } else {
      this.useCustomHeading = true;
      this.spendingForm.patchValue({
        heading: '',
        customHeading: spending.heading,
        amount: spending.amount,
        date: new Date(spending.date).toISOString().split('T')[0]
      });
    }

    this.toggleHeadingMode();
    if (!isPredefined) {
      this.toggleHeadingMode();
    }
  }

  deleteSpending(id: number): void {
    if (confirm('Are you sure you want to delete this spending?')) {
      this.spendingsService.deleteSpending(id).subscribe({
        next: (response) => {
          if (response.success) {
            this.successMessage = 'Spending deleted successfully!';
            this.loadSpendingsByDate();
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to delete spending';
        }
      });
    }
  }

  resetForm(): void {
    this.editingSpending = null;
    this.useCustomHeading = false;
    this.spendingForm.reset({
      heading: '',
      customHeading: '',
      amount: '',
      date: this.getTodayString()
    });
  }

  getTotalForDate(): number {
    return this.spendings.reduce((total, spending) => total + Number(spending.amount), 0);
  }

  goToHeadingsManager(): void {
    this.router.navigate(['/headings']);
  }

  goToExport(): void {
    this.router.navigate(['/export']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
