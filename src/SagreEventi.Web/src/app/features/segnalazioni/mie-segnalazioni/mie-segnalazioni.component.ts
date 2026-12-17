import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { formatPeriodo } from '../../../core/evento-utils/evento-utils';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';
import { TagComponent } from '../../../shared/tag/tag.component';

/** Segnalazioni fatte da questo dispositivo che non sono ancora pubbliche. Un eventuale rifiuto non è comunicato: restano "in attesa". */
@Component({
  selector: 'app-mie-segnalazioni',
  imports: [RouterLink, MatIconModule, TagComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mie-segnalazioni.component.html',
  styleUrl: './mie-segnalazioni.component.css',
})
export class MieSegnalazioniComponent {
  protected readonly store = inject(EventiStore);

  protected periodo = formatPeriodo;
}
