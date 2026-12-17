import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificheService } from '../../../core/notifiche/notifiche.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { PermessiService } from '../../../core/permessi/permessi.service';
import {
  durataGiorni,
  formatDataLunga,
  formatPeriodo,
  statoLabel,
  statoSeverity,
  TagSeverity,
  visualEvento,
} from '../../../core/evento-utils/evento-utils';
import { buildIcs, nomeFileSicuro, scaricaFile } from '../../../core/ics/ics';
import { primoLink, segmentaTesto } from '../../../core/link-utils/link-utils';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { MappaComponent } from '../../../shared/mappa/mappa.component';
import { TagComponent } from '../../../shared/tag/tag.component';

@Component({
  selector: 'app-evento-detail',
  imports: [RouterLink, MatButtonModule, MatIconModule, TagComponent, EmptyStateComponent, MappaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './evento-detail.component.html',
})
export class EventoDetailComponent {
  /** Parametro di rotta `:id`, legato tramite withComponentInputBinding. */
  readonly id = input.required<string>();

  protected readonly store = inject(EventiStore);
  protected readonly permessi = inject(PermessiService);
  private readonly messaggi = inject(NotificheService);

  protected readonly evento = computed(() => this.store.trova(this.id()));
  protected readonly visual = computed(() => {
    const e = this.evento();
    return e ? visualEvento(e) : { emoji: '🍽️', gradient: '' };
  });
  protected readonly label = computed(() => {
    const e = this.evento();
    return e ? statoLabel(e) : '';
  });
  protected readonly severity = computed<TagSeverity>(() => {
    const e = this.evento();
    return e ? statoSeverity(e) : 'secondary';
  });
  protected readonly periodo = computed(() => {
    const e = this.evento();
    return e ? formatPeriodo(e) : '';
  });
  protected readonly durata = computed(() => {
    const e = this.evento();
    return e ? durataGiorni(e) : 0;
  });
  protected readonly inizioLungo = computed(() => {
    const e = this.evento();
    return e ? formatDataLunga(e.dataInizioEvento) : '';
  });
  protected readonly fineLunga = computed(() => {
    const e = this.evento();
    return e ? formatDataLunga(e.dataFineEvento) : '';
  });
  /** The description split into plain text and links, so the template can draw each link as an anchor (never as HTML). */
  protected readonly descrizione = computed(() => segmentaTesto(this.evento()?.descrizioneEvento ?? ''));
  /** First link of the description: it also becomes a button next to the other actions. */
  protected readonly linkPrincipale = computed(() => primoLink(this.descrizione()));
  /** Posizione dell'evento, se è stata indicata (latitudine e longitudine insieme). */
  protected readonly posizione = computed(() => {
    const e = this.evento();
    return e && e.latitudine != null && e.longitudine != null ? { latitudine: e.latitudine, longitudine: e.longitudine } : null;
  });
  /** Link «Apri la mappa»: sul punto esatto quando c'è, altrimenti sulla città. */
  protected readonly urlMappa = computed(() => {
    const e = this.evento();
    const query = this.posizione() ? `${this.posizione()?.latitudine},${this.posizione()?.longitudine}` : (e?.cittaEvento ?? '');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  });

  protected aggiungiAlCalendario(): void {
    const e = this.evento();
    if (!e) return;
    scaricaFile(`${nomeFileSicuro(e.nomeEvento)}.ics`, buildIcs(e), 'text/calendar;charset=utf-8');
    this.messaggi.mostra({
      severity: 'success',
      summary: 'File del calendario scaricato',
      detail: "Aprilo per aggiungere l'evento.",
      life: 4000,
    });
  }

  protected async condividi(): Promise<void> {
    const e = this.evento();
    if (!e) return;
    const testo = `${e.nomeEvento} a ${e.cittaEvento}, ${formatPeriodo(e)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: e.nomeEvento, text: testo, url: location.href });
      } else {
        await navigator.clipboard.writeText(`${testo}\n${location.href}`);
        this.messaggi.mostra({ severity: 'success', summary: 'Copiato negli appunti', life: 3000 });
      }
    } catch {
      // condivisione annullata dall'utente o non consentita
    }
  }
}
