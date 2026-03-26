import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BusService } from '../../services/bus.service';
import { Bus } from '../../models/bus.model';

@Component({
  selector: 'app-bus-list',
  template: `
    <div class="list-container">
      <div class="list-header">
        <h2>Buses Registrados</h2>
        <button class="btn-primary" (click)="goToCreate()">+ Nuevo Bus</button>
      </div>

      @if (errorMessage()) {
        <div class="alert error">{{ errorMessage() }}</div>
      }

      @if (buses().length === 0 && !loading()) {
        <div class="empty-state">No hay buses registrados. Haz clic en "Nuevo Bus" para agregar uno.</div>
      }

      @if (buses().length > 0) {
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Placa</th>
                <th>Asientos</th>
                <th>Tipo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (bus of buses(); track bus.id) {
                <tr>
                  <td>{{ bus.id }}</td>
                  <td><strong>{{ bus.placa }}</strong></td>
                  <td>{{ bus.cantidadAsientos }}</td>
                  <td><span class="badge">{{ bus.tipoBus }}</span></td>
                  <td class="actions">
                    <button class="btn-edit" (click)="edit(bus.id!)">Editar</button>
                    <button class="btn-delete" (click)="confirmDelete(bus.id!)">Eliminar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .list-container { max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
    .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .list-header h2 { margin: 0; color: #1a237e; }
    .btn-primary { padding: 0.6rem 1.25rem; background: #1a237e; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .btn-primary:hover { background: #283593; }
    .table-wrapper { background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f5f5f5; padding: 0.75rem 1rem; text-align: left; font-size: 0.85rem; text-transform: uppercase; color: #666; font-weight: 700; }
    td { padding: 0.75rem 1rem; border-top: 1px solid #eee; font-size: 0.95rem; }
    tr:hover td { background: #fafafa; }
    .badge { display: inline-block; padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600; background: #e8eaf6; color: #1a237e; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-edit { padding: 0.35rem 0.75rem; background: #fff3e0; color: #e65100; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
    .btn-edit:hover { background: #ffe0b2; }
    .btn-delete { padding: 0.35rem 0.75rem; background: #fce4ec; color: #c62828; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
    .btn-delete:hover { background: #f8bbd0; }
    .empty-state { text-align: center; padding: 3rem; color: #888; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    .alert.error { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; background: #fce4ec; color: #c62828; }
  `]
})
export class BusListComponent implements OnInit {
  buses = signal<Bus[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  constructor(private busService: BusService, private router: Router) {}

  ngOnInit() { this.loadBuses(); }

  loadBuses() {
    this.loading.set(true);
    this.busService.getAll().subscribe({
      next: (data) => { this.buses.set(data); this.loading.set(false); },
      error: () => { this.errorMessage.set('Error al cargar los buses'); this.loading.set(false); }
    });
  }

  goToCreate() { this.router.navigate(['/buses/nuevo']); }
  edit(id: number) { this.router.navigate(['/buses/editar', id]); }

  confirmDelete(id: number) {
    if (confirm('¿Está seguro de eliminar este bus?')) {
      this.busService.delete(id).subscribe({
        next: () => this.loadBuses(),
        error: () => this.errorMessage.set('Error al eliminar el bus')
      });
    }
  }
}
