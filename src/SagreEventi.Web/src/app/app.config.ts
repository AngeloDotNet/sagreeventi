import { ApplicationConfig, inject, isDevMode, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideServiceWorker } from '@angular/service-worker';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth-interceptor/auth.interceptor';
import { ConfigService } from './core/config/config.service';
import { IconeService } from './core/icone/icone.service';
import { ThemeService } from './core/theme/theme.service';
import { SagrePreset } from './theme';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    // Solo nella build di produzione; si registra dopo 30 s (o appena l'app è stabile) per non rallentare l'avvio
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' }),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    // La configurazione va caricata prima di tutto; poi i ruoli vengono riallineati con il server e i periodi dei temi
    provideAppInitializer(async () => {
      // inject() va chiamato prima di ogni await: dopo non c'è più il contesto di iniezione (NG0203)
      const config = inject(ConfigService);
      const auth = inject(AuthService);
      const theme = inject(ThemeService);
      inject(IconeService).registra();
      await config.load();
      void auth.aggiornaUtente();
      // Non si attende: fino alla risposta valgono i periodi predefiniti
      void theme.caricaPeriodi();
    }),
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } },
    providePrimeNG({
      ripple: true,
      theme: {
        preset: SagrePreset,
        options: { darkModeSelector: '.app-dark' },
      },
      translation: {
        firstDayOfWeek: 1,
        dayNames: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
        dayNamesShort: ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
        dayNamesMin: ['D', 'L', 'M', 'M', 'G', 'V', 'S'],
        monthNames: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
        monthNamesShort: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
        today: 'Oggi',
        clear: 'Pulisci',
        weekHeader: 'Sett.',
        dateFormat: 'dd/mm/yy',
        accept: 'Sì',
        reject: 'No',
        apply: 'Applica',
        cancel: 'Annulla',
        emptyMessage: 'Nessun risultato',
        emptyFilterMessage: 'Nessun risultato',
      },
    }),
  ],
};
