import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuantityService } from '../../services/quantity.service';
import { QuantityInputDTO, QuantityMeasurementDTO, MeasurementType, getUnitsForType } from '../../models/quantity.model';

type Operation = 'ADD' | 'SUBTRACT' | 'MULTIPLY' | 'DIVIDE' | 'COMPARE';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="operations-container">
      <h2>Quantity Operations</h2>

      <div class="form-group">
        <label>Measurement Type</label>
        <select [(ngModel)]="selectedType" (change)="onTypeChange()" class="form-control">
          @for (type of measurementTypes; track type) {
            <option [value]="type">{{ formatType(type) }}</option>
          }
        </select>
      </div>

      <div class="operations-grid">
        @for (op of operations; track op) {
          <button 
            class="operation-card" 
            (click)="openModal(op)"
            [class.disabled]="isOperationDisabled(op)">
            {{ formatOperation(op) }}
            @if (isTemperatureRestricted(op)) {
              <span class="badge badge-info">Temperature only</span>
            }
          </button>
        }
      </div>

      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h3>{{ formatOperation(selectedOperation!) }} Operation</h3>
            
            <div class="form-group">
              <label>First Quantity</label>
              <div class="quantity-input">
                <input type="number" [(ngModel)]="firstValue" class="form-control" placeholder="Value">
                <select [(ngModel)]="firstUnit" class="form-control">
                  @for (unit of currentUnits; track unit) {
                    <option [value]="unit">{{ unit }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Second Quantity</label>
              <div class="quantity-input">
                <input type="number" [(ngModel)]="secondValue" class="form-control" placeholder="Value">
                <select [(ngModel)]="secondUnit" class="form-control">
                  @for (unit of currentUnits; track unit) {
                    <option [value]="unit">{{ unit }}</option>
                  }
                </select>
              </div>
            </div>

            @if (selectedOperation === 'MULTIPLY' || selectedOperation === 'DIVIDE') {
              <div class="form-group">
                <label>Scalar Value</label>
                <input type="number" [(ngModel)]="scalarValue" class="form-control" placeholder="Enter scalar">
              </div>
            }

            <div class="modal-actions">
              <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" (click)="executeOperation()" [disabled]="isLoading()">
                {{ isLoading() ? 'Processing...' : 'Execute' }}
              </button>
            </div>
          </div>
        </div>
      }

      @if (result()) {
        <div class="result">
          <h3>Result</h3>
          <p class="result-value">{{ formatResult(result()!) }}</p>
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
    .operations-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }
    .operations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 1rem;
      margin: 1.5rem 0;
    }
    .operation-card {
      padding: 1.5rem;
      background: #f5f5f5;
      border: 2px solid #ddd;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }
    .operation-card:hover:not(.disabled) {
      background: #e3f2fd;
      border-color: #2196f3;
    }
    .operation-card.disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .badge-info {
      font-size: 0.7rem;
      background: #17a2b8;
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .modal-content {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      width: 90%;
      max-width: 450px;
    }
    .quantity-input {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }
    .result {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #e8f5e9;
      border-radius: 8px;
    }
    .result-value {
      font-size: 1.25rem;
      font-weight: bold;
      color: #2e7d32;
    }
    .result-meta {
      font-size: 0.875rem;
      color: #666;
    }
  `]
})
export class OperationsComponent {
  measurementTypes = Object.values(MeasurementType);
  operations: Operation[] = ['ADD', 'SUBTRACT', 'MULTIPLY', 'DIVIDE', 'COMPARE'];
  
  selectedType: MeasurementType = MeasurementType.LENGTH;
  currentUnits: string[] = [];
  selectedOperation: Operation | null = null;
  
  firstValue = 0;
  firstUnit = '';
  secondValue = 0;
  secondUnit = '';
  scalarValue = 1;
  
  showModal = signal(false);
  result = signal<QuantityMeasurementDTO | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private quantityService: QuantityService) {
    this.onTypeChange();
  }

  onTypeChange(): void {
    this.currentUnits = getUnitsForType(this.selectedType);
    this.firstUnit = this.currentUnits[0] || '';
    this.secondUnit = this.currentUnits[0] || '';
  }

  formatType(type: MeasurementType): string {
    return type.replace('_', ' ').replace('_', ' ');
  }

  formatOperation(op: Operation): string {
    const labels: Record<Operation, string> = {
      ADD: 'Add',
      SUBTRACT: 'Subtract',
      MULTIPLY: 'Multiply',
      DIVIDE: 'Divide',
      COMPARE: 'Compare'
    };
    return labels[op];
  }

  openModal(operation: Operation): void {
    if (this.selectedType === MeasurementType.TEMPERATURE && (operation === 'ADD' || operation === 'SUBTRACT' || operation === 'MULTIPLY' || operation === 'DIVIDE')) {
      this.error.set(`${this.formatOperation(operation)} is not allowed for temperature units. Only Compare and Convert are permitted.`);
      return;
    }
    this.selectedOperation = operation;
    this.showModal.set(true);
    this.result.set(null);
    this.error.set(null);
  }

  isOperationDisabled(op: Operation): boolean {
    return this.selectedType === MeasurementType.TEMPERATURE && (op === 'ADD' || op === 'SUBTRACT' || op === 'MULTIPLY' || op === 'DIVIDE');
  }

  isTemperatureRestricted(op: Operation): boolean {
    return op === 'ADD' || op === 'SUBTRACT' || op === 'MULTIPLY' || op === 'DIVIDE';
  }

  closeModal(): void {
    this.showModal.set(false);
    this.selectedOperation = null;
  }

  formatResult(result: QuantityMeasurementDTO): string {
    if (result.operation === 'COMPARE') {
      return result.resultString === 'true' ? 'Equal' : 'Not Equal';
    }
    return `${result.thisValue} ${result.thisUnit} ${result.operation} ${result.thatValue} ${result.thatUnit} = ${result.resultValue} ${result.resultUnit}`;
  }

  executeOperation(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const input: QuantityInputDTO = {
      thisQuantityDTO: { value: this.firstValue, unit: this.firstUnit, type: this.selectedType },
      thatQuantityDTO: { 
        value: this.secondValue, 
        unit: this.secondUnit, 
        type: this.selectedType 
      }
    };

    let observable;
    switch (this.selectedOperation) {
      case 'ADD':
        observable = this.quantityService.add(input);
        break;
      case 'SUBTRACT':
        observable = this.quantityService.subtract(input);
        break;
      case 'MULTIPLY':
        observable = this.quantityService.multiply(input);
        break;
      case 'DIVIDE':
        observable = this.quantityService.divide(input);
        break;
      case 'COMPARE':
        observable = this.quantityService.compare(input);
        break;
      default:
        return;
    }

    observable.subscribe({
      next: (result: QuantityMeasurementDTO) => {
        this.result.set(result);
        this.isLoading.set(false);
        this.closeModal();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error.set(err.error?.message || 'Operation failed');
        this.isLoading.set(false);
      }
    });
  }
}
