import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAX_INDIRIZZO, gradoValido } from '../../../../core/evento-utils/evento-utils';
import { GeocodingService, PuntoTrovato } from '../../../../core/geocoding/geocoding.service';
import { MappaComponent } from '../../../../shared/mappa/mappa.component';
import { MessaggioComponent } from '../../../../shared/messaggio/messaggio.component';
import { NumeroDecimaleDirective } from '../../../../shared/numero-decimale/numero-decimale.directive';
import { messaggioErrore } from '../evento-form.errori';
import { CampoForm, EventoFormGroup, ValoriEvento } from '../evento-form.model';

/** The map only gets values it can draw: a field being typed or out of range leaves the point out. */
const gradoPerMappa = (valore: number | null | undefined, limite: number): number | null =>
  valore != null && gradoValido(valore, limite) ? valore : null;

/** Secondo passo del form evento: indirizzo e posizione sulla mappa (facoltativi). */
@Component({
  selector: 'app-passo-dove',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MappaComponent,
    MessaggioComponent,
    NumeroDecimaleDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './passo-dove.component.html',
  styleUrl: './passo-dove.component.css',
})
export class PassoDoveComponent {
  /** Form condiviso con gli altri passi. */
  readonly form = input.required<EventoFormGroup>();
  /** Valori correnti del form: la mappa legge da qui le coordinate. */
  readonly valori = input.required<ValoriEvento>();
  /** Dove porta «Annulla». */
  readonly collegamentoAnnulla = input.required<string | readonly string[]>();
  /** The manual latitude/longitude fields start collapsed: the map and the search are enough for most people. */
  readonly coordinateAperte = model(false);
  /** L'utente chiede di passare al passo successivo. */
  readonly avanti = output();
  /** L'utente chiede di tornare al passo precedente. */
  readonly indietro = output();

  private readonly geocoding = inject(GeocodingService);

  protected readonly maxIndirizzo = MAX_INDIRIZZO;
  /** Ricerca sulla mappa in corso: il pulsante resta disattivato fino alla risposta. */
  protected readonly cercando = signal(false);
  /** Esito dell'ultima ricerca: il nome del punto trovato, o `null` se la ricerca non ha dato un risultato. */
  protected readonly trovato = signal<PuntoTrovato | null>(null);
  /** Risultato vuoto della ricerca (il servizio non conosce l'indirizzo). */
  protected readonly nessunRisultato = signal(false);
  /** La ricerca non è riuscita (rete assente o servizio bloccato). */
  protected readonly erroreRicerca = signal(false);

  protected readonly latitudineMappa = computed(() => gradoPerMappa(this.valori().latitudine, 90));
  protected readonly longitudineMappa = computed(() => gradoPerMappa(this.valori().longitudine, 180));

  protected errore(nome: CampoForm): string | null {
    return messaggioErrore(this.form().controls[nome], nome);
  }

  /** Il punto spostato sulla mappa (tocco o trascinamento) diventa la posizione del form. */
  protected sposta(punto: { latitudine: number; longitudine: number }): void {
    const form = this.form();
    form.patchValue({ latitudine: punto.latitudine, longitudine: punto.longitudine });
    form.markAsDirty();
    this.nessunRisultato.set(false);
    this.erroreRicerca.set(false);
    this.trovato.set(null);
  }

  /**
   * Cerca indirizzo e città su Nominatim e porta il punto sul primo risultato. Una sola richiesta per clic.
   * Se la ricerca non trova nulla o fallisce, il form resta com'è: si può salvare senza posizione.
   */
  protected async trovaSullaMappa(): Promise<void> {
    const form = this.form();
    const indirizzo = form.controls.indirizzo.value.trim();
    const citta = form.controls.cittaEvento.value.trim();
    const query = [indirizzo, citta].filter(Boolean).join(', ');
    if (!citta || !query) return;

    this.cercando.set(true);
    this.trovato.set(null);
    this.nessunRisultato.set(false);
    this.erroreRicerca.set(false);
    try {
      const punto = await this.geocoding.cerca(query);
      if (!punto) {
        this.nessunRisultato.set(true);
        return;
      }
      form.patchValue({ latitudine: punto.latitudine, longitudine: punto.longitudine });
      form.markAsDirty();
      this.trovato.set(punto);
    } catch {
      this.erroreRicerca.set(true);
    } finally {
      this.cercando.set(false);
    }
  }
}
