import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { EventiStore } from '../../../../core/eventi-store/eventi-store.service';
import { IntestazioneCalendarioComponent } from '../../../../shared/intestazione-calendario/intestazione-calendario.component';
import { MessaggioComponent } from '../../../../shared/messaggio/messaggio.component';
import { messaggioErrore } from '../evento-form.errori';
import { CampoForm, EventoFormGroup } from '../evento-form.model';

/** Primo passo del form evento: nome, città e date. */
@Component({
  selector: 'app-passo-quando',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MessaggioComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './passo-quando.component.html',
  styleUrl: './passo-quando.component.css',
})
export class PassoQuandoComponent {
  /** Form condiviso con gli altri passi. */
  readonly form = input.required<EventoFormGroup>();
  /** Primo giorno scelto, o oggi: è il minimo dell'ultimo giorno. */
  readonly minimoFine = input.required<Date>();
  /** Dove porta «Annulla». */
  readonly collegamentoAnnulla = input.required<string | readonly string[]>();
  /** L'utente chiede di passare al passo successivo. */
  readonly avanti = output();

  protected readonly store = inject(EventiStore);
  protected readonly intestazioneCalendario = IntestazioneCalendarioComponent;

  protected errore(nome: CampoForm): string | null {
    return messaggioErrore(this.form().controls[nome], nome);
  }
}
