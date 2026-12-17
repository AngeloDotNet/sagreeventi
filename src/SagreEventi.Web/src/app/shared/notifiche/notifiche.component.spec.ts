import { TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { NotificheService } from '../../core/notifiche/notifiche.service';
import { NotificheComponent } from './notifiche.component';

describe('NotificheComponent', () => {
    let servizio: NotificheService;

    const crea = () => {
        const fixture = TestBed.createComponent(NotificheComponent);
        fixture.detectChanges();
        return { fixture, el: fixture.nativeElement as HTMLElement };
    };

    beforeEach(() => {
        vi.useFakeTimers();
        TestBed.configureTestingModule({ imports: [MatIconTestingModule] });
        servizio = TestBed.inject(NotificheService);
    });

    afterEach(() => vi.useRealTimers());

    const titoli = (el: HTMLElement) => Array.from(el.querySelectorAll('.notifica-titolo')).map((t) => t.textContent);

    it('closes a message when its time is over and keeps the sticky one', () => {
        const { fixture, el } = crea();
        servizio.mostra({ severity: 'success', summary: 'Breve', life: 4000 });
        servizio.mostra({ severity: 'error', summary: 'Fissa', sticky: true });
        fixture.detectChanges();

        vi.advanceTimersByTime(60000);
        fixture.detectChanges();

        expect(titoli(el)).toEqual(['Fissa']);
    });

    it('suspends the timer while the pointer is over the message', () => {
        const { fixture, el } = crea();
        servizio.mostra({ severity: 'info', summary: 'Sotto il puntatore' });
        fixture.detectChanges();
        const messaggio = el.querySelector('app-notifica')!;

        messaggio.dispatchEvent(new Event('mouseenter'));
        vi.advanceTimersByTime(60000);
        fixture.detectChanges();
        expect(titoli(el)).toHaveLength(1);

        messaggio.dispatchEvent(new Event('mouseleave'));
        vi.advanceTimersByTime(3000);
        fixture.detectChanges();
        expect(titoli(el)).toHaveLength(0);
    });

    it('closes a sticky message with its button', () => {
        const { fixture, el } = crea();
        servizio.mostra({ severity: 'error', summary: 'Fissa', sticky: true });
        fixture.detectChanges();

        el.querySelector<HTMLButtonElement>('button[aria-label="Chiudi"]')!.click();
        fixture.detectChanges();

        expect(titoli(el)).toHaveLength(0);
    });

    it('shows hostile text as plain text', () => {
        const { fixture, el } = crea();
        const ostile = '<img src=x onerror=alert(1)>';
        servizio.mostra({ severity: 'error', summary: ostile, detail: ostile });
        fixture.detectChanges();

        expect(el.querySelector('img')).toBeNull();
        expect(titoli(el)).toEqual([ostile]);
    });
});
