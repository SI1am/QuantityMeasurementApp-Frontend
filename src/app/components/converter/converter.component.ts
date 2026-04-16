import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuantityService } from '../../services/quantity.service';
import { QuantityInputDTO, QuantityMeasurementDTO, MeasurementType, getUnitsForType } from '../../models/quantity.model';

@Component({
  selector: 'app-converter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="converter-container">
      <h2>Unit Converter</h2>
      
      <div class="form-group">
        <label>Measurement Type</label>
        <select [(ngModel)]="selectedType" (change)="onTypeChange()" class="form-control">
          @for (type of measurementTypes; track type) {
            <option [value]="type">{{ formatType(type) }}</option>
          }
        </select>
      </div>

      <div class="conversion-form">
        <div class="form-group">
          <label>From Unit</label>
          <select [(ngModel)]="fromUnit" class="form-control">
            @for (unit of currentUnits; track unit) {
              <option [value]="unit">{{ unit }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label>Value</label>
          <input type="number" [(ngModel)]="value" class="form-control" placeholder="Enter value">
        </div>

        <div class="form-group">
          <label>To Unit</label>
          <select [(ngModel)]="toUnit" class="form-control">
            @for (unit of currentUnits; track unit) {
              <option [value]="unit">{{ unit }}</option>
            }
          </select>
        </div>
      </div>

      <button (click)="convert()" class="btn btn-primary" [disabled]="isLoading()">
        {{ isLoading() ? 'Converting...' : 'Convert' }}
      </button>

      @if (result()) {
        <div class="result">
          <h3>Result</h3>
          <p class="result-value">{{ value }} {{ fromUnit }} = {{ result()!.resultValue }} {{ result()!.resultUnit }}</p>
          <p class="result-meta">
            Operation: {{ result()!.operation }} | 
            Type: {{ result()!.resultMeasurementType }}
          </p>
        </div>
      }

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }
    </div>
  `,
  styles: [`
    .converter-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 2rem;
    }
    .conversion-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin: 1.5rem 0;
    }
    .conversion-form .form-group:first-child {
      grid-column: 1 / -1;
    }
    .result {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #e8f5e9;
      border-radius: 8px;
    }
    .result-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #2e7d32;
    }
    .result-meta {
      font-size: 0.875rem;
      color: #666;
    }
  `]
})
export class ConverterComponent {
  measurementTypes = Object.values(MeasurementType);
  selectedType: MeasurementType = MeasurementType.LENGTH;
  currentUnits: string[] = [];
  fromUnit = '';
  toUnit = '';
  value = 1;
  
  result = signal<QuantityMeasurementDTO | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private quantityService: QuantityService) {
    this.onTypeChange();
  }

  onTypeChange(): void {
    this.currentUnits = getUnitsForType(this.selectedType);
    this.fromUnit = this.currentUnits[0] || '';
    this.toUnit = this.currentUnits[1] || this.currentUnits[0] || '';
  }

  formatType(type: MeasurementType): string {
    return type.replace('_', ' ').replace('_', ' ');
  }

  convert(): void {
    if (!this.fromUnit || !this.toUnit || !this.value) {
      this.error.set('Please fill all fields');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    const input: QuantityInputDTO = {
      thisQuantityDTO: { value: this.value, unit: this.fromUnit, type: this.selectedType },
      thatQuantityDTO: { value: 0, unit: this.toUnit, type: this.selectedType }
    };

    this.quantityService.convert(input).subscribe({
      next: (result) => {
        this.result.set(result);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Conversion failed');
        this.isLoading.set(false);
      }
    });
  }
}
