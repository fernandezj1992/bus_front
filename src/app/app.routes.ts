import { Routes } from '@angular/router';
import { BusListComponent } from './components/bus-list/bus-list';
import { BusFormComponent } from './components/bus-form/bus-form';
import { ViajeListComponent } from './components/viaje-list/viaje-list';
import { ViajeFormComponent } from './components/viaje-form/viaje-form';

export const routes: Routes = [
  { path: '', redirectTo: '/buses', pathMatch: 'full' },
  { path: 'buses', component: BusListComponent },
  { path: 'buses/nuevo', component: BusFormComponent },
  { path: 'buses/editar/:id', component: BusFormComponent },
  { path: 'viajes', component: ViajeListComponent },
  { path: 'viajes/nuevo', component: ViajeFormComponent },
  { path: 'viajes/editar/:id', component: ViajeFormComponent },
];
