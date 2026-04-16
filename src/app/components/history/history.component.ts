import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuantityService } from '../../services/quantity.service';
import { QuantityMeasurementDTO, MeasurementType } from '../../models/quantity.model';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="history-container">
      <h2>Operation History</h2>

      <div class="filters">
        <div class="form-group">
          <label>Filter by Type</label>
          <select [(ngModel)]="filterType" (change)="loadHistory()" class="form-control">
            <option value="">All Types</option>
            @for (type of measurementTypes; track type) {
              <option [value]="type">{{ formatType(type) }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label>Filter by Operation</label>
          <select [(ngModel)]="filterOperation" (change)="loadHistory()" class="form-control">
            <option value="">All Operations</option>
            <option value="CONVERT">Convert</option>
            <option value="ADD">Add</option>
            <option value="SUBTRACT">Subtract</option>
            <option value="MULTIPLY">Multiply</option>
            <option value="DIVIDE">Divide</option>
            <option value="COMPARE">Compare</option>
          </select>
        </div>

        <button class="btn btn-secondary" (click)="refresh()">
          Refresh
        </button>
      </div>

      @if (isLoading()) {
        <div class="loading">Loading history...</div>
      } @else if (history().length === 0) {
        <div class="empty-state">
          <p>No operations found.</p>
          <p>Try converting some units or performing operations!</p>
        </div>
      } @else {
        <table class="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Operation</th>
              <th>Type</th>
              <th>Input</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            @for (item of history(); track item.id) {
              <tr>
                <td>{{ formatDate(item.createdAt) }}</td>
                <td><span class="badge badge-{{ item.operation.toLowerCase() }}">{{ item.operation }}</span></td>
                <td>{{ formatType(item.thisMeasurementType) }}</td>
                <td>{{ formatInput(item) }}</td>
                <td class="result-cell">{{ formatResult(item) }}</td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }
    </div>
  `,
  styles: [`
    .history-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem;
    }
    .filters {
      display: flex;
      gap: 1rem;
      align-items: flex-end;
      margin-bottom: 2rem;
    }
    .filters .form-group {
      flex: 1;
    }
    .filters .form-control {
      width: 100%;
    }
    .history-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      border-radius: 8px;
      overflow: hidden;
    }
    .history-table th,
    .history-table td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    .history-table th {
      background: #f5f5f5;
      font-weight: 600;
    }
    .history-table tr:last-child td {
      border-bottom: none;
    }
    .history-table tr:hover {
      background: #fafafa;
    }
    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge-convert { background: #e3f2fd; color: #1565c0; }
    .badge-add { background: #e8f5e9; color: #2e7d32; }
    .badge-subtract { background: #fce4ec; color: #c62828; }
    .badge-multiply { background: #fff3e0; color: #e65100; }
    .badge-divide { background: #f3e5f5; color: #7b1fa2; }
    .badge-compare { background: #e0f7fa; color: #00838f; }
    .result-cell {
      font-weight: 600;
      color: #2e7d32;
    }
    .empty-state {
      text-align: center;
      padding: 4rem;
      color: #666;
    }
    .loading {
      text-align: center;
      padding: 2rem;
      color: #666;
    }
  `]
})
export class HistoryComponent implements OnInit {
  measurementTypes = Object.values(MeasurementType);
  history = signal<QuantityMeasurementDTO[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  
  filterType = '';
  filterOperation = '';

  constructor(private quantityService: QuantityService) {}

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.isLoading.set(true);
    this.error.set(null);

    let observable;
    if (this.filterOperation) {
      observable = this.quantityService.getOperationHistory(this.filterOperation);
    } else if (this.filterType) {
      observable = this.quantityService.getMeasurementHistory(this.filterType);
    } else {
      observable = this.quantityService.getHistory();
    }

    observable.subscribe({
      next: (data) => {
        let filtered = data;
        if (this.filterOperation && this.filterType) {
          filtered = data.filter(item => 
            item.thisMeasurementType === this.filterType && 
            item.operation === this.filterOperation
          );
        }
        this.history.set(filtered);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load history');
        this.isLoading.set(false);
      }
    });
  }

  refresh(): void {
    this.filterType = '';
    this.filterOperation = '';
    this.loadHistory();
  }

  formatType(type: string): string {
    return type.replace('_', ' ').replace('_', ' ');
  }

  formatDate(timestamp: string): string {
    return new Date(timestamp).toLocaleString();
  }

  formatInput(item: QuantityMeasurementDTO): string {
    return `${item.thisValue} ${item.thisUnit} ${item.operation === 'CONVERT' ? '→' : item.operation} ${item.thatValue} ${item.thatUnit}`;
  }

  formatResult(item: QuantityMeasurementDTO): string {
    if (item.operation === 'COMPARE') {
      return item.resultString === 'true' ? 'Equal (=)' : 'Not Equal';
    }
    return `${item.resultValue} ${item.resultUnit}`;
  }
}
