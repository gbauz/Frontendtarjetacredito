import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

// 🔹 Importa la clase y el servicio desde models
import { TarjetaCredito, TarjetaService } from '../../models/tarjetaCredito';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './footer.html',
  styleUrls: ['./footer.css']
})
export class FooterComponent {
  form: FormGroup;
  submitted = signal(false);

  cardPreview = signal({
    titular: 'NOMBRE APELLIDO',
    numero: '•••• •••• •••• ••••',
    expiracion: 'MM/AA'
  });

  // 🔹 Inyectamos tu TarjetaService existente
  constructor(private fb: FormBuilder, private tarjetaSrv: TarjetaService) {
    // Sin validaciones: campos vacíos (puedes añadir required si lo deseas)
    this.form = this.fb.group({
      titular: [''],
      numero: [''],
      expiracion: [''],
      cvv: ['']
    });

    // actualiza vista previa
    this.form.valueChanges.subscribe(val => {
      const numero = val.numero ? this.formatCardNumberDisplay(val.numero) : '•••• •••• •••• ••••';
      const titular = val.titular ? val.titular.toUpperCase() : 'NOMBRE APELLIDO';
      const expiracion = val.expiracion ? val.expiracion : 'MM/AA';
      this.cardPreview.set({ titular, numero, expiracion });
    });
  }

  // --------- helpers ---------
  formatCardNumberDisplay(value: string) {
    const digits = (value || '').replace(/\D/g, '').slice(0, 19);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  }

  onNumeroInput(e: Event) {
    const input = e.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 19);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    input.value = formatted;
    this.form.get('numero')?.setValue(formatted, { emitEvent: true });
  }

  onExpiracionInput(e: Event) {
    const input = e.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    let formatted = digits;
    if (digits.length >= 3) formatted = digits.slice(0,2) + '/' + digits.slice(2);
    input.value = formatted;
    this.form.get('expiracion')?.setValue(formatted, { emitEvent: true });
  }

  // --------- Submit (sin validaciones) ---------
  onSubmit() {
    this.submitted.set(true);

    // Si quieres evitar enviar cuando todo está vacío, descomenta esto:
    // if (!this.form.value.titular && !this.form.value.numero) return;

    const raw = this.form.value;
    const payload: TarjetaCredito = {
      titular: raw['titular']?.trim() ?? '',
      numeroTarjeta: (raw['numero'] as string ?? '').replace(/\s+/g, ''),
      fechaExpiracion: raw['expiracion'] ?? '',
      cvv: raw['cvv'] ?? ''
    };

    this.tarjetaSrv.crearTarjeta(payload).subscribe({
      next: (res) => {
        alert('✅ Tarjeta registrada correctamente');
        console.log('Tarjeta guardada:', res);
        this.form.reset();
        this.submitted.set(false);
      },
      error: (err) => {
        console.error(err);
        alert('❌ Error al guardar la tarjeta');
      }
    });
  }

  get f() {
    return this.form.controls;
  }
}
