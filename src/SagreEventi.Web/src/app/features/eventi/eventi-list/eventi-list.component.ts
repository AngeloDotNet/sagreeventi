import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { normalizzaTesto, parseLocalDate, statoEvento } from '../../../core/evento-utils/evento-utils';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { EventoCardComponent } from '../../../shared/evento-card/evento-card.component';
import { ScheletroComponent } from '../../../shared/scheletro/scheletro.component';

type Periodo = 'tutti' | 'in-corso' | 'in-arrivo';
type Ordine = 'data' | 'nome' | 'citta';
type Vista = 'grid' | 'list';

@Component({
  selector: 'app-eventi-list',
  imports: [
    FormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    ScheletroComponent,
    EmptyStateComponent,
    EventoCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './eventi-list.component.html',
})
export class EventiListComponent {
  protected readonly store = inject(EventiStore);
  protected readonly scheletri = [1, 2, 3, 4, 5, 6];

  protected readonly query = signal('');
  protected readonly citta = signal<string | null>(null);
  protected readonly periodo = signal<Periodo>('tutti');
  protected readonly ordine = signal<Ordine>('data');
  protected readonly vista = signal<Vista>('grid');

  /** Text of the city field: follows the chosen city, but can differ while the user is typing. */
  protected readonly testoCitta = linkedSignal(() => this.citta() ?? '');

  /** Cities offered under the field: all of them, or those containing what is being typed. */
  protected readonly cittaProposte = computed(() => {
    const scritto = this.testoCitta();
    const q = scritto === (this.citta() ?? '') ? '' : normalizzaTesto(scritto.trim());
    return this.store.citta().filter((c) => normalizzaTesto(c).includes(q));
  });

  protected readonly opzioniPeriodo: { label: string; value: Periodo }[] = [
    { label: 'Tutti', value: 'tutti' },
    { label: 'In corso', value: 'in-corso' },
    { label: 'In arrivo', value: 'in-arrivo' },
  ];

  protected readonly opzioniOrdine: { label: string; value: Ordine }[] = [
    { label: 'Data di inizio', value: 'data' },
    { label: 'Nome', value: 'nome' },
    { label: 'Città', value: 'citta' },
  ];

  protected readonly filtriAttivi = computed(
    () => this.query().trim() !== '' || this.citta() !== null || this.periodo() !== 'tutti',
  );

  protected readonly risultati = computed(() => {
    const q = normalizzaTesto(this.query().trim());
    const citta = this.citta();
    const periodo = this.periodo();

    const lista = this.store.eventi().filter((e) => {
      const stato = statoEvento(e);
      if (periodo === 'tutti' && stato === 'terminato') return false;
      if (periodo === 'in-corso' && stato !== 'in-corso') return false;
      if (periodo === 'in-arrivo' && stato !== 'in-arrivo') return false;
      if (citta && e.cittaEvento.trim() !== citta) return false;
      if (q && !normalizzaTesto(`${e.nomeEvento} ${e.cittaEvento} ${e.descrizioneEvento}`).includes(q)) return false;
      return true;
    });

    switch (this.ordine()) {
      case 'nome':
        return lista.sort((a, b) => a.nomeEvento.localeCompare(b.nomeEvento, 'it'));
      case 'citta':
        return lista.sort((a, b) => a.cittaEvento.localeCompare(b.cittaEvento, 'it'));
      default:
        return lista.sort(
          (a, b) => parseLocalDate(a.dataInizioEvento).getTime() - parseLocalDate(b.dataInizioEvento).getTime(),
        );
    }
  });

  /** Typing only narrows the suggestions; emptying the field removes the filter. */
  protected scriviCitta(testo: string): void {
    this.testoCitta.set(testo);
    if (testo === '') this.citta.set(null);
  }

  /** Closing the suggestions without choosing puts back the city in use. */
  protected chiudiCitta(): void {
    this.testoCitta.set(this.citta() ?? '');
  }

  protected azzera(): void {
    this.query.set('');
    this.citta.set(null);
    this.periodo.set('tutti');
  }
}
