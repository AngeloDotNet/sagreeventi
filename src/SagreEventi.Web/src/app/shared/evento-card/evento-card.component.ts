import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { formatPeriodo, statoLabel, statoSeverity, visualEvento } from '../../core/evento-utils/evento-utils';
import { EventoLocale } from '../../core/models/models';
import { TagComponent } from '../tag/tag.component';

@Component({
  selector: 'app-evento-card',
  imports: [RouterLink, MatIconModule, TagComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './evento-card.component.html',
})
export class EventoCardComponent {
  readonly evento = input.required<EventoLocale>();
  readonly layout = input<'grid' | 'list'>('grid');

  protected readonly visual = computed(() => visualEvento(this.evento()));
  protected readonly label = computed(() => statoLabel(this.evento()));
  protected readonly severity = computed(() => statoSeverity(this.evento()));
  protected readonly periodo = computed(() => formatPeriodo(this.evento()));
}
