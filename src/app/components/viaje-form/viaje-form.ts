import { Component, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { timer } from 'rxjs';
import { ViajeService } from '../../services/viaje.service';
import { BusService } from '../../services/bus.service';
import { Bus } from '../../models/bus.model';
import { ESTADOS_VIAJE } from '../../models/viaje.model';

@Component({
  selector: 'app-viaje-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="form-container">
      <h2>{{ isEdit() ? 'Editar' : 'Generar' }} Viaje</h2>

      @if (errorMessage()) {
        <div class="alert error">{{ errorMessage() }}</div>
      }
      @if (successMessage()) {
        <div class="alert success">{{ successMessage() }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="busId">Seleccionar Bus</label>
          <select id="busId" formControlName="busId">
            <option value="" disabled>Seleccione un bus</option>
            @for (bus of buses(); track bus.id) {
              <option [value]="bus.id">
                {{ bus.placa }} - {{ bus.tipoBus }} ({{ bus.cantidadAsientos }} asientos)
              </option>
            }
          </select>
          @if (form.get('busId')?.invalid && form.get('busId')?.touched) {
            <span class="error-text">Seleccione un bus</span>
          }
        </div>

        <div class="form-group">
          <label for="fechaIda">Fecha de Ida</label>
          <input id="fechaIda" type="datetime-local" formControlName="fechaIda" />
          @if (form.get('fechaIda')?.invalid && form.get('fechaIda')?.touched) {
            <span class="error-text">La fecha de ida es obligatoria</span>
          }
        </div>

        <div class="form-group">
          <label for="fechaVuelta">Fecha de Vuelta (opcional)</label>
          <input id="fechaVuelta" type="datetime-local" formControlName="fechaVuelta" />
        </div>

        <div class="form-group">
          <label for="estado">Estado del Viaje</label>
          <select id="estado" formControlName="estado">
            <option value="" disabled>Seleccione un estado</option>
            @for (estado of estados; track estado) {
              <option [value]="estado">{{ formatEstado(estado) }}</option>
            }
          </select>
          @if (form.get('estado')?.invalid && form.get('estado')?.touched) {
            <span class="error-text">Seleccione un estado</span>
          }
        </div>

        <div class="form-actions">
          <button type="submit" [disabled]="form.invalid || loading()" class="btn-primary">
            {{ loading() ? 'Guardando...' : (isEdit() ? 'Actualizar' : 'Generar Viaje') }}
          </button>
          <button type="button" class="btn-secondary" (click)="goBack()">Cancelar</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container { max-width: 500px; margin: 2rem auto; padding: 2rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    h2 { margin: 0 0 1.5rem; color: #1a237e; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; margin-bottom: 0.4rem; font-weight: 600; color: #333; font-size: 0.9rem; }
    input, select { width: 100%; padding: 0.65rem 0.75rem; border: 1.5px solid #ddd; border-radius: 8px; font-size: 0.95rem; transition: border-color 0.2s; box-sizing: border-box; }
    input:focus, select:focus { outline: none; border-color: #1a237e; }
    .error-text { color: #d32f2f; font-size: 0.8rem; margin-top: 0.25rem; display: block; }
    .form-actions { display: flex; gap: 0.75rem; margin-top: 1.5rem; }
    .btn-primary { flex: 1; padding: 0.7rem; background: #1a237e; color: white; border: none; border-radius: 8px; font-size: 0.95rem; font-weight: 600; cursor: pointer; }
    .btn-primary:hover:not(:disabled) { background: #283593; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary { flex: 1; padding: 0.7rem; background: #f5f5f5; color: #333; border: 1.5px solid #ddd; border-radius: 8px; font-size: 0.95rem; font-weight: 600; cursor: pointer; }
    .btn-secondary:hover { background: #eee; }
    .alert { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
    .alert.error { background: #fce4ec; color: #c62828; }
    .alert.success { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class ViajeFormComponent implements OnInit {
  form!: FormGroup;
  buses = signal<Bus[]>([]);
  estados = ESTADOS_VIAJE;
  isEdit = signal(false);
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private viajeId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private viajeService: ViajeService,
    private busService: BusService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      busId: ['', Validators.required],
      fechaIda: ['', Validators.required],
      fechaVuelta: [''],
      estado: ['', Validators.required]
    });

    this.busService.getAll().subscribe({
      next: (buses) => this.buses.set(buses),
      error: () => this.errorMessage.set('Error al cargar los buses')
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.viajeId = +id;
      this.viajeService.getById(this.viajeId).subscribe({
        next: (viaje) => {
          this.form.patchValue({
            busId: String(viaje.busId),
            fechaIda: viaje.fechaIda ? viaje.fechaIda.substring(0, 16) : '',
            fechaVuelta: viaje.fechaVuelta ? viaje.fechaVuelta.substring(0, 16) : '',
            estado: viaje.estado
          });
        },
        error: () => this.errorMessage.set('Error al cargar el viaje')
      });
    }
  }

  formatEstado(estado: string): string { return estado.replace('_', ' '); }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const data = { ...this.form.value, busId: Number(this.form.value.busId) };
    if (!data.fechaVuelta) data.fechaVuelta = null;

    const request = this.isEdit()
      ? this.viajeService.update(this.viajeId!, data)
      : this.viajeService.create(data);

    request.subscribe({
      next: () => {
        this.successMessage.set(this.isEdit() ? 'Viaje actualizado' : 'Viaje generado');
        timer(1000).subscribe(() => this.router.navigate(['/viajes']));
      },
      error: (err) => {
        this.loading.set(false);
        const e = err.error;
        let msg = 'Error al guardar el viaje';
        if (e?.message) msg = e.message;
        else if (e?.errors) msg = Object.values(e.errors).join(', ');
        else if (typeof e === 'string') msg = e;
        this.errorMessage.set(msg);
      }
    });
  }

  goBack() { this.router.navigate(['/viajes']); }
}
