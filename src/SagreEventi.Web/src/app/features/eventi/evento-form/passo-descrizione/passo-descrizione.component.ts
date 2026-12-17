import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MessaggioComponent } from '../../../../shared/messaggio/messaggio.component';
import { messaggioErrore } from '../evento-form.errori';
import { EventoFormGroup, ValoriEvento } from '../evento-form.model';

const FORMATO_DATA = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Terzo passo del form evento: riepilogo, descrizione e invio. */
@Component({
  selector: 'app-passo-descrizione',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MessaggioComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './passo-descrizione.component.html',
  styleUrl: './passo-descrizione.component.css',
})
export class PassoDescrizioneComponent {
  /** Form condiviso con gli altri passi. */
  readonly form = input.required<EventoFormGroup>();
  /** Valori correnti del form, aggiornati a ogni modifica. */
  readonly valori = input.required<ValoriEvento>();
  /** Vero se si sta modificando un evento esistente. */
  readonly inModifica = input.required<boolean>();
  /** Vero se la segnalazione sarà pubblicata solo dopo la revisione. */
  readonly daModerare = input.required<boolean>();
  /** Dove porta «Annulla». */
  readonly collegamentoAnnulla = input.required<string | readonly string[]>();
  /** L'utente chiede di tornare al passo precedente. */
  readonly indietro = output();

  /** Summary shown in the last step, so the user can check the data before sending. */
  protected readonly riepilogo = computed(() => {
    const v = this.valori();
    const data = (d: Date | null): string => (d ? FORMATO_DATA.format(d) : '—');
    const stessoGiorno = v.dataInizioEvento && v.dataFineEvento && v.dataInizioEvento.getTime() === v.dataFineEvento.getTime();
    return {
      nome: v.nomeEvento.trim() || '—',
      citta: v.cittaEvento.trim() || '—',
      periodo: stessoGiorno ? data(v.dataInizioEvento) : `dal ${data(v.dataInizioEvento)} al ${data(v.dataFineEvento)}`,
      indirizzo: v.indirizzo.trim() || 'Non indicato',
      posizione: v.latitudine !== null && v.longitudine !== null ? 'Indicata sulla mappa' : 'Non indicata',
    };
  });

  protected errore(): string | null {
    return messaggioErrore(this.form().controls.descrizioneEvento, 'descrizioneEvento');
  }
}
