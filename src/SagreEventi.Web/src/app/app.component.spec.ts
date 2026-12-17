import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { AggiornamentoAppService } from './core/aggiornamento-app/aggiornamento-app.service';
import { AuthService } from './core/auth/auth.service';
import { EventiStore } from './core/eventi-store/eventi-store.service';
import { PermessiService } from './core/permessi/permessi.service';
import { RevisioneService } from './core/revisione/revisione.service';
import { ThemeService } from './core/theme/theme.service';
import { SyncStatusComponent } from './shared/sync-status/sync-status.component';
import { BarraSuperioreComponent } from './shared/barra-superiore/barra-superiore.component';

@Component({ selector: 'app-sync-status', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class SyncStatusStubComponent {}

describe('AppComponent navigation', () => {
  let fixture: ComponentFixture<AppComponent>;
  const mieSegnalazioni = signal<unknown[]>([]);
  const modificaConsentita = signal(false);
  const inAttesa = signal<number | null>(null);

  const crea = () => {
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  /** Opens the topbar "⋮" menu and returns its entries (the menu lives in the overlay, outside the component). */
  const apriMenu = async () => {
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness.with({ selector: '.menu-azioni' }));
    await menu.open();
    return Array.from(document.body.querySelectorAll<HTMLElement>('.app-menu [role="menuitem"]'));
  };

  beforeEach(() => {
    mieSegnalazioni.set([]);
    modificaConsentita.set(false);
    inAttesa.set(null);

    TestBed.configureTestingModule({
      imports: [MatIconTestingModule],
      providers: [
        provideRouter([]),
        { provide: ThemeService, useValue: { tema: signal('light'), imposta: () => undefined, disponibile: () => true } },
        { provide: AuthService, useValue: { autenticato: signal(false), email: signal(null), logout: () => undefined } },
        { provide: AggiornamentoAppService, useValue: { disponibile: signal(false), aggiorna: () => undefined } },
        { provide: EventiStore, useValue: { mieSegnalazioni, online: signal(false), ultimaSincronizzazione: signal(null), sincronizza: () => Promise.resolve(true) } },
        { provide: PermessiService, useValue: { modificaConsentita } },
        { provide: RevisioneService, useValue: { inAttesa, azzera: () => undefined, aggiornaConteggio: () => Promise.resolve() } },
      ],
    });
    TestBed.overrideComponent(BarraSuperioreComponent, { remove: { imports: [SyncStatusComponent] }, add: { imports: [SyncStatusStubComponent] } });
  });

  const vociMobile = (el: HTMLElement) =>
    Array.from(el.querySelectorAll<HTMLAnchorElement>('nav.nav-mobile a')).map((a) => ({
      testo: a.querySelector('span')?.textContent?.trim(),
      href: a.getAttribute('href'),
      aria: a.getAttribute('aria-label'),
      evidenziata: a.classList.contains('nav-mobile-plus'),
    }));

  describe('mobile bottom bar', () => {
    it('shows Home, Eventi, Segnala, Agenda and Info, in this order', () => {
      const el = crea();

      expect(vociMobile(el).map((v) => v.testo)).toEqual(['Home', 'Eventi', 'Segnala', 'Agenda', 'Info']);
      expect(vociMobile(el).map((v) => v.href)).toEqual(['/', '/eventi', '/eventi/nuovo', '/agenda', '/informazioni']);
    });

    it('highlights only "Segnala" and gives "Info" its full accessible name', () => {
      const voci = vociMobile(crea());

      expect(voci.filter((v) => v.evidenziata).map((v) => v.testo)).toEqual(['Segnala']);
      expect(voci.find((v) => v.testo === 'Info')?.aria).toBe('Informazioni');
      expect(voci.filter((v) => v.testo !== 'Info').every((v) => v.aria === null)).toBe(true);
    });

    it('keeps the same five entries when the user has own reports and can moderate', () => {
      mieSegnalazioni.set([{ id: 'a' }]);
      modificaConsentita.set(true);

      expect(vociMobile(crea()).map((v) => v.testo)).toEqual(['Home', 'Eventi', 'Segnala', 'Agenda', 'Info']);
    });
  });

  describe('desktop top navigation', () => {
    const vociDesktop = (el: HTMLElement) => Array.from(el.querySelectorAll('nav.nav-desktop a')).map((a) => a.textContent?.trim());

    it('is unchanged for an anonymous user', () => {
      expect(vociDesktop(crea())).toEqual(['Home', 'Eventi', 'Agenda']);
    });

    it('adds only "Le mie" when the device has an own report, never "Gestione"', () => {
      mieSegnalazioni.set([{ id: 'a' }]);
      modificaConsentita.set(true);
      inAttesa.set(3);

      expect(vociDesktop(crea())).toEqual(['Home', 'Eventi', 'Agenda', 'Le mie']);
    });

    it('does not add "Gestione" for a moderator without own reports', () => {
      modificaConsentita.set(true);
      inAttesa.set(3);

      expect(vociDesktop(crea())).toEqual(['Home', 'Eventi', 'Agenda']);
    });
  });

  describe('top menu', () => {
    const etichette = (voci: HTMLElement[]) => voci.map((v) => v.textContent?.trim());

    it('has Informazioni and, last, Accedi only for an anonymous user', async () => {
      crea();

      expect(etichette(await apriMenu())).toEqual(['Informazioni', 'Accedi']);
    });

    it('adds "Le mie" (mobile-only) and "Gestione", before Informazioni and the account entry', async () => {
      mieSegnalazioni.set([{ id: 'a' }]);
      modificaConsentita.set(true);
      crea();

      const voci = await apriMenu();

      expect(etichette(voci)).toEqual(['Le mie', 'Gestione', 'Informazioni', 'Accedi']);
      expect(voci.filter((v) => v.classList.contains('solo-mobile')).map((v) => v.textContent?.trim())).toEqual(['Le mie']);
    });

    it('shows "Gestione (N)" at every width for a moderator, without own reports', async () => {
      modificaConsentita.set(true);
      inAttesa.set(2);
      crea();

      const voci = await apriMenu();

      expect(etichette(voci)).toEqual(['Gestione (2)', 'Informazioni', 'Accedi']);
      expect(voci.some((v) => v.classList.contains('solo-mobile'))).toBe(false);
    });
  });

  describe('badge on the "⋮" button', () => {
    const badge = (el: HTMLElement) => el.querySelector('.menu-badge');
    const nomeBottone = (el: HTMLElement) => el.querySelector('.menu-azioni')?.getAttribute('aria-label');

    it('shows the number of reports to moderate, and announces it in the button name', () => {
      modificaConsentita.set(true);
      inAttesa.set(3);
      const el = crea();

      expect(badge(el)?.textContent?.trim()).toBe('3');
      expect(nomeBottone(el)).toBe('Menu, 3 segnalazioni da moderare');
    });

    it('uses the singular for one report', () => {
      modificaConsentita.set(true);
      inAttesa.set(1);

      expect(nomeBottone(crea())).toBe('Menu, 1 segnalazione da moderare');
    });

    it('is absent when nothing is waiting for review', () => {
      modificaConsentita.set(true);
      inAttesa.set(0);
      const el = crea();

      expect(badge(el)).toBeNull();
      expect(nomeBottone(el)).toBe('Menu');
    });

    it('is absent when the count is not known yet', () => {
      modificaConsentita.set(true);
      inAttesa.set(null);

      expect(badge(crea())).toBeNull();
    });

    it('is never shown to who cannot moderate, even if a count is left over', () => {
      modificaConsentita.set(false);
      inAttesa.set(5);
      const el = crea();

      expect(badge(el)).toBeNull();
      expect(nomeBottone(el)).toBe('Menu');
    });
  });
});
