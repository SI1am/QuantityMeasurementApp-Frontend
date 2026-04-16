import { Routes } from '@angular/router';
import { ConverterComponent } from './components/converter/converter.component';
import { OperationsComponent } from './components/operations/operations.component';
import { HistoryComponent } from './components/history/history.component';

export const routes: Routes = [
  { path: '', redirectTo: '/converter', pathMatch: 'full' },
  { path: 'converter', component: ConverterComponent },
  { path: 'operations', component: OperationsComponent },
  { path: 'history', component: HistoryComponent }
];
