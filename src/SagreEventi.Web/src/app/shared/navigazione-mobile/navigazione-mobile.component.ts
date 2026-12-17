import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/** Una voce della barra di navigazione in basso. */
interface VoceMobile {
  path: string;
  etichetta: string;
  icona: string;
  esatto: boolean;
  evidenzia: boolean;
  ariaLabel?: string;
}

/** Barra di navigazione in basso dei telefoni: sempre queste cinque voci, «Segnala» al centro in evidenza. */
@Component({
  selector: 'app-navigazione-mobile',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navigazione-mobile.component.html',
  styleUrl: './navigazione-mobile.component.css',
})
export class NavigazioneMobileComponent {
  protected readonly linkMobile: readonly VoceMobile[] = [
    { path: '/', etichetta: 'Home', icona: 'home', esatto: true, evidenzia: false },
    { path: '/eventi', etichetta: 'Eventi', icona: 'grid_view', esatto: false, evidenzia: false },
    { path: '/eventi/nuovo', etichetta: 'Segnala', icona: 'add', esatto: false, evidenzia: true },
    { path: '/agenda', etichetta: 'Agenda', icona: 'calendar_today', esatto: false, evidenzia: false },
    // Short label: "Informazioni" does not fit a column on a 360 px screen; screen readers still get the full name
    { path: '/informazioni', etichetta: 'Info', icona: 'info', esatto: false, evidenzia: false, ariaLabel: 'Informazioni' },
  ];
}
