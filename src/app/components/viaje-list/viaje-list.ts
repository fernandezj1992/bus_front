import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ViajeService } from '../../services/viaje.service';
import { Viaje } from '../../models/viaje.model';

@Component({
  selector: 'app-viaje-list',
  imports: [DatePipe],
  template: `
    <div class="list-container">
      <div class="list-header">
        <h2>Viajes</h2>
        <button class="btn-primary" (click)="goToCreate()">+ Nuevo Viaje</button>
      </div>

      @if (errorMessage()) {
        <div class="alert error">{{ errorMessage() }}</div>
      }

      @if (viajes().length === 0 && !loading()) {
        <div class="empty-state">No hay viajes registrados. Haz clic en "Nuevo Viaje" para generar uno.</div>
      }

      @if (viajes().length > 0) {
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Bus (Placa)</th>
                <th>Fecha Ida</th>
                <th>Fecha Vuelta</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (viaje of viajes(); track viaje.id) {
                <tr>
                  <td>{{ viaje.id }}</td>
                  <td><strong>{{ viaje.bus?.placa }}</strong></td>
                  <td>{{ viaje.fechaIda | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td>{{ viaje.fechaVuelta ? (viaje.fechaVuelta | date:'dd/MM/yyyy HH:mm') : '—' }}</td>
                  <td>
                    <span class="badge" [attr.data-estado]="viaje.estado">{{ formatEstado(viaje.estado) }}</span>
                  </td>
                  <td class="actions">
                    <button class="btn-edit" (click)="edit(viaje.id!)">Editar</button>
                    <button class="btn-delete" (click)="confirmDelete(viaje.id!)">Eliminar</button>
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
    .list-container { max-width: 1000px; margin: 2rem auto; padding: 0 1rem; }
    .list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .list-header h2 { margin: 0; color: #1a237e; }
    .btn-primary { padding: 0.6rem 1.25rem; background: #1a237e; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .btn-primary:hover { background: #283593; }
    .table-wrapper { background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f5f5f5; padding: 0.75rem 1rem; text-align: left; font-size: 0.85rem; text-transform: uppercase; color: #666; font-weight: 700; }
    td { padding: 0.75rem 1rem; border-top: 1px solid #eee; font-size: 0.95rem; }
    tr:hover td { background: #fafafa; }
    .badge { display: inline-block; padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .badge[data-estado="PROGRAMADO"] { background: #e3f2fd; color: #1565c0; }
    .badge[data-estado="EN_PROCESO"] { background: #fff3e0; color: #e65100; }
    .badge[data-estado="FINALIZADO"] { background: #e8f5e9; color: #2e7d32; }
    .badge[data-estado="CANCELADO"] { background: #fce4ec; color: #c62828; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-edit { padding: 0.35rem 0.75rem; background: #fff3e0; color: #e65100; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
    .btn-edit:hover { background: #ffe0b2; }
    .btn-delete { padding: 0.35rem 0.75rem; background: #fce4ec; color: #c62828; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
    .btn-delete:hover { background: #f8bbd0; }
    .empty-state { text-align: center; padding: 3rem; color: #888; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    .alert.error { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; background: #fce4ec; color: #c62828; }
  `]
})
export class ViajeListComponent implements OnInit {
  viajes = signal<Viaje[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  constructor(private viajeService: ViajeService, private router: Router) {}

  ngOnInit() { this.loadViajes(); }

  loadViajes() {
    this.loading.set(true);
    this.viajeService.getAll().subscribe({
      next: (data) => { this.viajes.set(data); this.loading.set(false); },
      error: () => { this.errorMessage.set('Error al cargar los viajes'); this.loading.set(false); }
    });
  }

  formatEstado(estado: string): string { return estado.replace('_', ' '); }
  goToCreate() { this.router.navigate(['/viajes/nuevo']); }
  edit(id: number) { this.router.navigate(['/viajes/editar', id]); }

  confirmDelete(id: number) {
    if (confirm('¿Está seguro de eliminar este viaje?')) {
      this.viajeService.delete(id).subscribe({
        next: () => this.loadViajes(),
        error: () => this.errorMessage.set('Error al eliminar el viaje')
      });
    }
  }
}
