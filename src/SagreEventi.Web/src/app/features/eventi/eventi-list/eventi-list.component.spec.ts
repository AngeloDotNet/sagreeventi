import { signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatAutocompleteHarness } from '@angular/material/autocomplete/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter } from '@angular/router';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { EventoLocale } from '../../../core/models/models';
import { EventiListComponent } from './eventi-list.component';

const evento = (id: string, cittaEvento: string): EventoLocale => ({
    id,
    nomeEvento: `Sagra di ${cittaEvento}`,
    cittaEvento,
    dataInizioEvento: '2999-10-24T00:00:00',
    dataFineEvento: '2999-10-26T00:00:00',
    descrizioneEvento: 'Stand gastronomici',
    eventoConcluso: false,
    dataOraUltimaModifica: '2026-10-01T10:00:00Z',
    stato: 'Approvato',
});

describe('EventiListComponent city filter', () => {
    let fixture: ComponentFixture<EventiListComponent>;
    let campo: MatAutocompleteHarness;

    const titoli = (): string[] =>
        Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.ev-title')).map((h) => h.textContent.trim());

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [MatIconTestingModule],
            providers: [
                provideRouter([]),
                {
                    provide: EventiStore,
                    useValue: {
                        eventi: signal([evento('a', 'Marino'), evento('b', 'Soriano'), evento('c', 'Città di Castello')]),
                        citta: signal(['Città di Castello', 'Marino', 'Soriano']),
                        sincronizzando: signal(false),
                    },
                },
            ],
        });
        fixture = TestBed.createComponent(EventiListComponent);
        campo = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatAutocompleteHarness);
    });

    const proposte = async (): Promise<string[]> => Promise.all((await campo.getOptions()).map((o) => o.getText()));

    it('narrows the suggestions while typing, ignoring case and accents, without filtering the events yet', async () => {
        await campo.enterText('citta');

        expect(await proposte()).toEqual(['Città di Castello']);
        expect(titoli()).toHaveLength(3);
    });

    it('filters the events once a city is chosen', async () => {
        await campo.enterText('mar');
        await campo.selectOption({ text: 'Marino' });

        expect(titoli()).toEqual(['Sagra di Marino']);
    });

    it('shows every event again when the field is cleared', async () => {
        await campo.selectOption({ text: 'Marino' });

        (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('[aria-label="Svuota il filtro città"]')?.click();
        await fixture.whenStable();

        expect(await campo.getValue()).toBe('');
        expect(titoli()).toHaveLength(3);
    });

    it('puts back the chosen city when the suggestions are closed without choosing', async () => {
        await campo.selectOption({ text: 'Marino' });
        await campo.enterText('x');
        await campo.blur();

        expect(await campo.getValue()).toBe('Marino');
        expect(titoli()).toEqual(['Sagra di Marino']);
    });
});
