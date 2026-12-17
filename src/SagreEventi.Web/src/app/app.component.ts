import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from './core/auth/auth.service';
import { EventiStore } from './core/eventi-store/eventi-store.service';
import { PermessiService } from './core/permessi/permessi.service';
import { RevisioneService } from './core/revisione/revisione.service';
import { Tema, ThemeService } from './core/theme/theme.service';
import { AggiornamentoAppService } from './core/aggiornamento-app/aggiornamento-app.service';
import { ErroreNavigazioneService } from './core/errore-navigazione/errore-navigazione.service';
import { SincronizzazioneAutomaticaService } from './core/sincronizzazione-automatica/sincronizzazione-automatica.service';
import { NotificheComponent } from './shared/notifiche/notifiche.component';
import { SyncStatusComponent } from './shared/sync-status/sync-status.component';

/** An entry of the topbar menu: a link (`path`) or an action. */
interface VoceMenu {
  etichetta: string;
  icona: string;
  path?: string;
  soloMobile?: boolean;
  azione?: () => void;
}

/** Entries of the theme picker. */
const TEMI_MENU: readonly { tema: Tema; etichetta: string; icona: string }[] = [
  { tema: 'light', etichetta: 'Tema chiaro', icona: 'light_mode' },
  { tema: 'dark', etichetta: 'Tema scuro', icona: 'dark_mode' },
  { tema: 'pasqua', etichetta: 'Tema Pasqua', icona: 'uovo' },
  { tema: 'ferragosto', etichetta: 'Tema Ferragosto', icona: 'ombrellone' },
  { tema: 'halloween', etichetta: 'Tema Halloween', icona: 'zucca' },
  { tema: 'natale', etichetta: 'Tema Natale chiaro', icona: 'albero' },
  { tema: 'natale-scuro', etichetta: 'Tema Natale scuro', icona: 'albero' },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatMenuModule, NotificheComponent, SyncStatusComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly auth = inject(AuthService);
  protected readonly aggiornamento = inject(AggiornamentoAppService);
  protected readonly store = inject(EventiStore);
  private readonly router = inject(Router);
  private readonly permessi = inject(PermessiService);
  private readonly revisione = inject(RevisioneService);

  /** "Le mie" (own reports): only when this device holds a report of the user that is not approved yet, whatever the role. */
  private readonly linkMie = computed(() =>
    this.store.mieSegnalazioni().length > 0 ? [{ path: '/segnalazioni', etichetta: 'Le mie', icona: 'inbox', esatto: false }] : [],
  );

  /** "Gestione" (moderation): only for who can moderate. It lives in the top menu, never in the navigation bars. */
  private readonly linkGestione = computed(() =>
    this.permessi.modificaConsentita()
      ? [{ path: '/gestione', etichetta: this.etichettaGestione(), icona: 'settings', esatto: false }]
      : [],
  );

  /** Reports waiting for review, for who can moderate (0 for everybody else): shown as a badge on the "⋮" button. */
  protected readonly daModerare = computed(() => (this.permessi.modificaConsentita() ? (this.revisione.inAttesa() ?? 0) : 0));

  /** Accessible name of the "⋮" button: it also announces the badge. */
  protected readonly etichettaMenu = computed(() => {
    const n = this.daModerare();
    return n > 0 ? `Menu, ${n} ${n === 1 ? 'segnalazione' : 'segnalazioni'} da moderare` : 'Menu';
  });

  /** Desktop top navigation. */
  protected readonly link = computed(() => [
    { path: '/', etichetta: 'Home', icona: 'home', esatto: true },
    { path: '/eventi', etichetta: 'Eventi', icona: 'grid_view', esatto: false },
    { path: '/agenda', etichetta: 'Agenda', icona: 'calendar_today', esatto: false },
    ...this.linkMie(),
  ]);

  /** Mobile bottom navigation: always these five entries, "Segnala" in the middle (highlighted). */
  protected readonly linkMobile: readonly { path: string; etichetta: string; icona: string; esatto: boolean; evidenzia: boolean; ariaLabel?: string }[] = [
    { path: '/', etichetta: 'Home', icona: 'home', esatto: true, evidenzia: false },
    { path: '/eventi', etichetta: 'Eventi', icona: 'grid_view', esatto: false, evidenzia: false },
    { path: '/eventi/nuovo', etichetta: 'Segnala', icona: 'add', esatto: false, evidenzia: true },
    { path: '/agenda', etichetta: 'Agenda', icona: 'calendar_today', esatto: false, evidenzia: false },
    // Short label: "Informazioni" does not fit a column on a 360 px screen; screen readers still get the full name
    { path: '/informazioni', etichetta: 'Info', icona: 'info', esatto: false, evidenzia: false, ariaLabel: 'Informazioni' },
  ];

  /**
   * Entries of the topbar menu: "Le mie" (mobile only: on desktop the top navigation has it), "Gestione" (every width,
   * for who can moderate), the information page and, last, the account entry (login or logout).
   */
  protected readonly voci = computed<VoceMenu[]>(() => [
    ...this.linkMie().map((l) => ({ etichetta: l.etichetta, icona: l.icona, path: l.path, soloMobile: true })),
    ...this.linkGestione().map((l) => ({ etichetta: l.etichetta, icona: l.icona, path: l.path })),
    { etichetta: 'Informazioni', icona: 'info', path: '/informazioni' },
    this.auth.autenticato()
      ? { etichetta: `Esci (${this.auth.email()})`, icona: 'logout', azione: () => this.esci() }
      : { etichetta: 'Accedi', icona: 'person', path: '/login' },
  ]);

  /** Theme picker entries: the active one is highlighted. */
  protected readonly vociTema = computed(() =>
    TEMI_MENU.filter((t) => this.theme.disponibile(t.tema)).map((t) => ({ ...t, attivo: this.theme.tema() === t.tema })),
  );

  /** Icon and name of the current theme, for the picker button. */
  protected readonly temaCorrente = computed(() => TEMI_MENU.find((t) => t.tema === this.theme.tema()) ?? TEMI_MENU[0]);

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

  private etichettaGestione(): string {
    const n = this.revisione.inAttesa();
    return n ? `Gestione (${n})` : 'Gestione';
  }

  protected esci(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}
