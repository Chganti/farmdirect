// src/app/pages/crop-form/crop-form.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CropService } from '../../services/services';
import { Crop } from '../../models';

@Component({
  selector: 'app-crop-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
<div class="form-page">
  <div class="form-card">
    <div class="form-card-header">
      <a routerLink="/farmer/dashboard" class="back-link">← Back to Dashboard</a>
      <h1>{{ isEdit ? 'Edit Crop Listing' : 'List a New Crop' }}</h1>
      <p>{{ isEdit ? 'Update your crop details' : 'Fill in the details to list your crop for sale' }}</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="submit()" class="crop-form">
      <div class="form-row">
        <div class="field-group">
          <label class="field-label">Crop Name *</label>
          <input type="text" formControlName="name" placeholder="e.g. Fresh Tomatoes"
                 class="field-input" [class.error]="isError('name')" />
          <span class="field-error" *ngIf="isError('name')">Crop name is required</span>
        </div>
        <div class="field-group">
          <label class="field-label">Category *</label>
          <select formControlName="category" class="field-input" [class.error]="isError('category')">
            <option value="">Select category</option>
            <option *ngFor="let cat of categories" [value]="cat.value">
              {{ cat.icon }} {{ cat.label }}
            </option>
          </select>
          <span class="field-error" *ngIf="isError('category')">Category is required</span>
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label class="field-label">Price per kg (₹) *</label>
          <input type="number" formControlName="pricePerKg" placeholder="0.00"
                 min="0.01" step="0.01" class="field-input" [class.error]="isError('pricePerKg')" />
          <span class="field-error" *ngIf="isError('pricePerKg')">Valid price required</span>
        </div>
        <div class="field-group">
          <label class="field-label">Quantity Available (kg) *</label>
          <input type="number" formControlName="quantityKg" placeholder="0.00"
                 min="0.01" step="0.1" class="field-input" [class.error]="isError('quantityKg')" />
          <span class="field-error" *ngIf="isError('quantityKg')">Valid quantity required</span>
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label class="field-label">Harvest Date *</label>
          <input type="date" formControlName="harvestDate" class="field-input"
                 [class.error]="isError('harvestDate')" />
          <span class="field-error" *ngIf="isError('harvestDate')">Harvest date required</span>
        </div>
        <div class="field-group">
          <label class="field-label">Location *</label>
          <input type="text" formControlName="location" placeholder="e.g. Nashik, Maharashtra"
                 class="field-input" [class.error]="isError('location')" />
          <span class="field-error" *ngIf="isError('location')">Location is required</span>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Description</label>
        <textarea formControlName="description" rows="4"
                  placeholder="Describe your crop — growing conditions, freshness, certifications..."
                  class="field-input"></textarea>
      </div>

      <!-- Image Upload -->
      <div class="field-group">
        <label class="field-label">Crop Image</label>
        <div class="image-upload-area" (click)="fileInput.click()"
             [class.has-image]="imagePreview()">
          <img *ngIf="imagePreview()" [src]="imagePreview()!" class="image-preview" />
          <div *ngIf="!imagePreview()" class="upload-placeholder">
            <span class="upload-icon">📸</span>
            <p>Click to upload crop image</p>
            <span class="upload-hint">JPG, PNG up to 10MB</span>
          </div>
          <input #fileInput type="file" accept="image/*" (change)="onFileSelect($event)"
                 style="display:none" />
        </div>
        <div class="upload-progress" *ngIf="uploading()">
          <div class="progress-bar"><div class="progress-fill" [style.width.%]="uploadProgress()"></div></div>
          <span>Uploading image...</span>
        </div>
      </div>

      <div class="server-error" *ngIf="error()">{{ error() }}</div>

      <div class="form-actions">
        <a routerLink="/farmer/dashboard" class="btn-cancel">Cancel</a>
        <button type="submit" [disabled]="loading() || uploading()" class="btn-primary">
          <span *ngIf="!loading()">{{ isEdit ? 'Update Listing' : 'Publish Listing' }}</span>
          <span *ngIf="loading()" class="spinner"></span>
        </button>
      </div>
    </form>
  </div>
</div>
  `
})
export class CropFormComponent implements OnInit {
  form!: FormGroup;
  isEdit   = false;
  cropId?: number;
  imagePreview = signal<string | null>(null);
  uploading    = signal(false);
  uploadProgress = signal(0);
  loading  = signal(false);
  error    = signal('');

  categories = [
    { label: 'Vegetables', value: 'VEGETABLES', icon: '🥦' },
    { label: 'Fruits',     value: 'FRUITS',     icon: '🍎' },
    { label: 'Grains',     value: 'GRAINS',     icon: '🌾' },
    { label: 'Pulses',     value: 'PULSES',     icon: '🫘' },
    { label: 'Spices',     value: 'SPICES',     icon: '🌶️' },
    { label: 'Dairy',      value: 'DAIRY',      icon: '🥛' },
    { label: 'Other',      value: 'OTHER',      icon: '🌿' },
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cropService: CropService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.cropId = Number(idParam);
      this.loadCrop(this.cropId);
    }
  }

  buildForm(): void {
    this.form = this.fb.group({
      name:        ['', [Validators.required, Validators.maxLength(150)]],
      category:    ['', Validators.required],
      pricePerKg:  ['', [Validators.required, Validators.min(0.01)]],
      quantityKg:  ['', [Validators.required, Validators.min(0.01)]],
      harvestDate: ['', Validators.required],
      location:    ['', Validators.required],
      description: [''],
      imageUrl:    ['']
    });
  }

  loadCrop(id: number): void {
    this.cropService.getCropById(id).subscribe(res => {
      if (res.success) {
        const c: Crop = res.data;
        this.form.patchValue({
          name: c.name,
          category: c.category,
          pricePerKg: c.pricePerKg,
          quantityKg: c.quantityKg,
          harvestDate: c.harvestDate,
          location: c.location,
          description: c.description,
          imageUrl: c.imageUrl
        });
        if (c.imageUrl) this.imagePreview.set(c.imageUrl);
      }
    });
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result as string);
    reader.readAsDataURL(file);

    // Upload to Firebase via backend
    this.uploading.set(true);
    this.uploadProgress.set(30);
    this.cropService.uploadCropImage(file).subscribe({
      next: res => {
        this.form.patchValue({ imageUrl: res.data });
        this.uploading.set(false);
        this.uploadProgress.set(100);
      },
      error: () => {
        this.uploading.set(false);
        this.error.set('Image upload failed. Please try again.');
      }
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');

    const req = this.form.value;
    const obs = this.isEdit
      ? this.cropService.updateCrop(this.cropId!, req)
      : this.cropService.createCrop(req);

    obs.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/farmer/dashboard']);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to save crop. Please try again.');
      }
    });
  }

  isError(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }
}
