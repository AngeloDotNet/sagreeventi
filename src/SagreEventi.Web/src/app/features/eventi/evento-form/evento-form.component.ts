import { ChangeDetectionStrategy, Component, OnInit, afterRenderEffect, computed, inject, input, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NotificheService } from '../../../core/notifiche/notifiche.service';
import { MatIconModule } from '@angular/material/icon';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { parseLocalDate, startOfToday, toDateOnlyIso } from '../../../core/evento-utils/evento-utils';
import { EventoDraft } from '../../../core/models/models';
import { PermessiService } from '../../../core/permessi/permessi.service';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { provideDateItaliane } from '../../../shared/data-italiana/adattatore-data-italiano';
import { CAMPI_PASSO, PassoForm, ULTIMO_PASSO, creaFormEvento } from './evento-form.model';
import { PassoDescrizioneComponent } from './passo-descrizione/passo-descrizione.component';
import { PassoDoveComponent } from './passo-dove/passo-dove.component';
import { PassoQuandoComponent } from './passo-quando/passo-quando.component';

export type { PassoForm } from './evento-form.model';

@Component({
  selector: 'app-evento-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    MatStepperModule,
    EmptyStateComponent,
    PassoQuandoComponent,
    PassoDoveComponent,
    PassoDescrizioneComponent,
  ],
  providers: [provideDateItaliane()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './evento-form.component.html',
})
export class EventoFormComponent implements OnInit {
  /** Presente solo nella rotta di modifica (`eventi/:id/modifica`). */
  readonly id = input<string>();

  protected readonly store = inject(EventiStore);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly messaggi = inject(NotificheService);
  private readonly permessi = inject(PermessiService);

  protected readonly nonTrovato = signal(false);

  /** A new report from someone who cannot moderate is published only after review (Admin and Editor publish at once). */
  protected readonly daModerare = computed(() => !this.id() && !this.permessi.puoModificare());

  /** Dove porta «Annulla»: il dettaglio dell'evento in modifica, altrimenti l'elenco. */
  protected readonly collegamentoAnnulla = computed(() => (this.id() ? ['/eventi', this.id()!] : '/eventi'));

  private readonly stepper = viewChild(MatStepper);

  /** Passo mostrato nello stepper. */
  protected readonly passo = signal<PassoForm>(1);
  /** Ultimo passo raggiungibile: in creazione cresce con «Avanti», in modifica sono subito tutti disponibili. */
  protected readonly passoMassimo = signal<PassoForm>(1);
  /** The manual latitude/longitude fields start collapsed: the map and the search are enough for most people. */
  protected readonly coordinateAperte = signal(false);

  protected readonly form = creaFormEvento(this.fb);

  private readonly inizioValore = toSignal(this.form.controls.dataInizioEvento.valueChanges, {
    initialValue: this.form.controls.dataInizioEvento.value,
  });
  /** Primo giorno scelto, o oggi: è il minimo dell'ultimo giorno. */
  protected readonly inizio = computed(() => this.inizioValore() ?? startOfToday());

  /** Valori del form come segnale: riepilogo e mappa li leggono dai passi. */
  protected readonly valoriForm = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  constructor() {
    // Moved after rendering: the stepper accepts a later step only once the previous ones are marked as completed
    afterRenderEffect(() => {
      const stepper = this.stepper();
      const indice = this.passo() - 1;
      if (stepper && stepper.selectedIndex !== indice) stepper.selectedIndex = indice;
    });
  }

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
    const e = this.store.trova(id);
    if (!e) {
      this.nonTrovato.set(true);
      return;
    }
    this.passoMassimo.set(ULTIMO_PASSO);
    this.form.patchValue({
      nomeEvento: e.nomeEvento,
      cittaEvento: e.cittaEvento,
      indirizzo: e.indirizzo ?? '',
      dataInizioEvento: parseLocalDate(e.dataInizioEvento),
      dataFineEvento: parseLocalDate(e.dataFineEvento),
      latitudine: e.latitudine ?? null,
      longitudine: e.longitudine ?? null,
      descrizioneEvento: e.descrizioneEvento,
    });
  }

  /**
   * Whether the fields of a step hold valid values (including the group rules that belong to that step).
   * Optional fields left empty are valid, so step 2 never blocks an empty location.
   */
  protected passoValido(passo: PassoForm): boolean {
    if (!CAMPI_PASSO[passo].every((campo) => this.form.controls[campo].valid)) return false;
    if (passo === 1) return !this.form.hasError('intervallo');
    if (passo === 2) return !this.form.hasError('coppiaCoordinate');
    return true;
  }

  /** Marks the fields of a step as touched so their errors become visible. */
  private mostraErroriPasso(passo: PassoForm): void {
    CAMPI_PASSO[passo].forEach((campo) => this.form.controls[campo].markAsTouched());
  }

  /** Goes to the next step only if the current one is valid; otherwise shows its errors. */
  protected avanti(): void {
    const corrente = this.passo();
    if (corrente >= ULTIMO_PASSO) return;
    this.mostraErroriPasso(corrente);
    if (!this.passoValido(corrente)) {
      this.apriCoordinateSeInvalide();
      return;
    }
    const prossimo = (corrente + 1) as PassoForm;
    this.passoMassimo.update((massimo) => (prossimo > massimo ? prossimo : massimo));
    this.passo.set(prossimo);
  }

  /** Goes back one step without validating. */
  protected indietro(): void {
    const corrente = this.passo();
    if (corrente > 1) this.passo.set((corrente - 1) as PassoForm);
  }

  /** Jumps to a step already reachable (the stepper header click). */
  protected vaiAlPasso(passo: number | undefined): void {
    if ((passo === 1 || passo === 2 || passo === 3) && passo <= this.passoMassimo()) this.passo.set(passo);
  }

  /** On a failed submit, takes the user to the first step that has invalid fields. */
  private vaiAlPrimoPassoConErrori(): void {
    const primo = ([1, 2, 3] as const).find((passo) => !this.passoValido(passo));
    if (!primo) return;
    this.passo.set(primo);
    this.apriCoordinateSeInvalide();
  }

  /** The manual coordinate fields must be visible when they are the ones holding the error. */
  private apriCoordinateSeInvalide(): void {
    const { latitudine, longitudine } = this.form.controls;
    if (latitudine.invalid || longitudine.invalid || this.form.hasError('coppiaCoordinate')) this.coordinateAperte.set(true);
  }

  protected salva(): void {
    // Enter in a field of an earlier step moves forward instead of saving an unfinished form.
    if (this.passo() < ULTIMO_PASSO) {
      this.avanti();
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.vaiAlPrimoPassoConErrori();
      return;
    }

    const v = this.form.getRawValue();
    if (!v.dataInizioEvento || !v.dataFineEvento) return;

    const draft: EventoDraft = {
      nomeEvento: v.nomeEvento.trim(),
      cittaEvento: v.cittaEvento.trim(),
      indirizzo: v.indirizzo.trim() || null,
      dataInizioEvento: toDateOnlyIso(v.dataInizioEvento),
      dataFineEvento: toDateOnlyIso(v.dataFineEvento),
      latitudine: v.latitudine,
      longitudine: v.longitudine,
      descrizioneEvento: v.descrizioneEvento.trim(),
    };

    const id = this.id();
    let destinazione: string;
    if (id) {
      this.store.aggiorna(id, draft);
      destinazione = id;
    } else {
      destinazione = this.store.crea(draft).id;
    }

    const inRevisione = this.daModerare();
    this.messaggi.mostra({
      severity: 'success',
      summary: id ? 'Modifiche salvate' : inRevisione ? 'Segnalazione ricevuta' : 'Evento segnalato',
      detail: inRevisione
        ? 'Sarà visibile a tutti dopo la revisione. Lo trovi in «Le mie segnalazioni».'
        : this.store.online()
          ? 'Lo sto inviando al server.'
          : 'Sei offline: partirà appena torni online.',
      life: inRevisione ? 7000 : 4000,
    });
    void this.store.sincronizza();
    void this.router.navigate(['/eventi', destinazione]);
  }
}
