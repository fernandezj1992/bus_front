import { Component, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { timer } from 'rxjs';
import { BusService } from '../../services/bus.service';
import { TIPOS_BUS } from '../../models/bus.model';

@Component({
  selector: 'app-bus-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="form-container">
      <h2>{{ isEdit() ? 'Editar' : 'Registrar' }} Bus</h2>

      @if (errorMessage()) {
        <div class="alert error">{{ errorMessage() }}</div>
      }
      @if (successMessage()) {
        <div class="alert success">{{ successMessage() }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="placa">Placa del Bus</label>
          <input id="placa" formControlName="placa" placeholder="Ej: ABC-123" />
          @if (form.get('placa')?.invalid && form.get('placa')?.touched) {
            <span class="error-text">La placa es obligatoria</span>
          }
        </div>

        <div class="form-group">
          <label for="cantidadAsientos">Cantidad de Asientos</label>
          <input id="cantidadAsientos" type="number" formControlName="cantidadAsientos" min="1" />
          @if (form.get('cantidadAsientos')?.invalid && form.get('cantidadAsientos')?.touched) {
            <span class="error-text">Debe ser un número mayor a 0</span>
          }
        </div>

        <div class="form-group">
          <label for="tipoBus">Tipo de Bus</label>
          <select id="tipoBus" formControlName="tipoBus">
            <option value="" disabled>Seleccione un tipo</option>
            @for (tipo of tiposBus; track tipo) {
              <option [value]="tipo">{{ tipo }}</option>
            }
          </select>
          @if (form.get('tipoBus')?.invalid && form.get('tipoBus')?.touched) {
            <span class="error-text">Seleccione un tipo de bus</span>
          }
        </div>

        <div class="form-actions">
          <button type="submit" [disabled]="form.invalid || loading()" class="btn-primary">
            {{ loading() ? 'Guardando...' : (isEdit() ? 'Actualizar' : 'Registrar') }}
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
export class BusFormComponent implements OnInit {
  form!: FormGroup;
  tiposBus = TIPOS_BUS;
  isEdit = signal(false);
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private busId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private busService: BusService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      placa: ['', Validators.required],
      cantidadAsientos: [null, [Validators.required, Validators.min(1)]],
      tipoBus: ['', Validators.required]
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.busId = +id;
      this.busService.getById(this.busId).subscribe({
        next: (bus) => this.form.patchValue(bus),
        error: () => this.errorMessage.set('Error al cargar el bus')
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request = this.isEdit()
      ? this.busService.update(this.busId!, this.form.value)
      : this.busService.create(this.form.value);

    request.subscribe({
      next: () => {
        this.successMessage.set(this.isEdit() ? 'Bus actualizado' : 'Bus registrado');
        timer(1000).subscribe(() => this.router.navigate(['/buses']));
      },
      error: (err) => {
        this.loading.set(false);
        const e = err.error;
        let msg = 'Error al guardar el bus';
        if (e?.message) msg = e.message;
        else if (e?.errors) msg = Object.values(e.errors).join(', ');
        else if (typeof e === 'string') msg = e;
        this.errorMessage.set(msg);
      }
    });
  }

  goBack() { this.router.navigate(['/buses']); }
}
