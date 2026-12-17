import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EventiStore } from './core/eventi-store/eventi-store.service';
import { PermessiService } from './core/permessi/permessi.service';
import { RevisioneService } from './core/revisione/revisione.service';
import { ErroreNavigazioneService } from './core/errore-navigazione/errore-navigazione.service';
import { SincronizzazioneAutomaticaService } from './core/sincronizzazione-automatica/sincronizzazione-automatica.service';
import { BarraSuperioreComponent } from './shared/barra-superiore/barra-superiore.component';
import { NavigazioneMobileComponent } from './shared/navigazione-mobile/navigazione-mobile.component';
import { NotificheComponent } from './shared/notifiche/notifiche.component';

/** Guscio dell'applicazione: barra superiore, contenuto, navigazione mobile e notifiche. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BarraSuperioreComponent, NavigazioneMobileComponent, NotificheComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly store = inject(EventiStore);
  private readonly permessi = inject(PermessiService);
  private readonly revisione = inject(RevisioneService);

  constructor() {
    // Starts listening for failed navigations (toast to the user)
    inject(ErroreNavigazioneService);
    // Starts the automatic synchronization (back to the foreground, and every few minutes while the page is visible)
    inject(SincronizzazioneAutomaticaService);

    if (this.store.online()) void this.store.sincronizza();

    // Contatore delle segnalazioni da rivedere: solo per chi può revisionare e solo online
    effect(() => {
      const abilitato = this.permessi.modificaConsentita();
      const online = this.store.online();
      untracked(() => {
        if (!abilitato) this.revisione.azzera();
        else if (online) void this.revisione.aggiornaConteggio();
      });
    });
  }
}
