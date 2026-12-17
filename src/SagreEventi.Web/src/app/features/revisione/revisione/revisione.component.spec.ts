import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { provideRouter } from '@angular/router';
import { EventiStore } from '../../../core/eventi-store/eventi-store.service';
import { Evento } from '../../../core/models/models';
import { NotificheService } from '../../../core/notifiche/notifiche.service';
import { PermessiService } from '../../../core/permessi/permessi.service';
import { RevisioneService } from '../../../core/revisione/revisione.service';
import { RevisioneComponent } from './revisione.component';

const evento = (id: string, nomeEvento: string): Evento => ({
    id,
    nomeEvento,
    cittaEvento: 'Ariccia',
    dataInizioEvento: '2026-10-24T00:00:00',
    dataFineEvento: '2026-10-26T00:00:00',
    descrizioneEvento: '<img src="x" onerror="alert(1)">',
    eventoConcluso: false,
    dataOraUltimaModifica: '2026-10-01T10:00:00Z',
    stato: 'InAttesa',
});

describe('RevisioneComponent', () => {
    let fixture: ComponentFixture<RevisioneComponent>;
    let pagina: HarnessLoader;
    let documento: HarnessLoader;
    let servizio: Record<'daRivedere' | 'conclusi' | 'approva' | 'rifiuta' | 'aggiornaConteggio', ReturnType<typeof vi.fn>>;
    let admin: boolean;

    const crea = async (): Promise<void> => {
        fixture = TestBed.createComponent(RevisioneComponent);
        pagina = TestbedHarnessEnvironment.loader(fixture);
        documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
        await fixture.whenStable();
    };

    const righe = async (): Promise<number> => (await (await pagina.getHarness(MatTableHarness)).getRows()).length;
    const pulsante = (testo: string | RegExp) => documento.getHarness(MatButtonHarness.with({ text: testo }));
    const casella = async (etichetta: string): Promise<MatCheckboxHarness> => {
    const caselle = await pagina.getAllHarnesses(MatCheckboxHarness);
    const etichette = await Promise.all(caselle.map((c) => c.getAriaLabel()));
    return caselle[etichette.indexOf(etichetta)];
  };

    beforeEach(() => {
        admin = false;
        servizio = {
            daRivedere: vi.fn().mockResolvedValue([evento('a', 'Sagra della porchetta'), evento('b', 'Festa della birra')]),
            conclusi: vi.fn().mockResolvedValue([]),
            approva: vi.fn().mockResolvedValue({ modificati: 1 }),
            rifiuta: vi.fn().mockResolvedValue({ modificati: 1 }),
            aggiornaConteggio: vi.fn().mockResolvedValue(undefined),
        };
        TestBed.configureTestingModule({
            imports: [MatIconTestingModule],
            providers: [
                provideRouter([]),
                { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
                { provide: RevisioneService, useValue: servizio },
                { provide: PermessiService, useValue: { eAdmin: () => admin } },
                { provide: EventiStore, useValue: { online: signal(true), eventi: signal([]), sincronizza: vi.fn() } },
            ],
        });
    });

    it('lists the reports, showing hostile text as plain text', async () => {
        await crea();

        expect(await righe()).toBe(2);
        expect((fixture.nativeElement as HTMLElement).querySelector('img')).toBeNull();
        expect((fixture.nativeElement as HTMLElement).textContent).toContain('<img src="x" onerror="alert(1)">');
    });

    it('offers the finished events tab to the Admin only', async () => {
        await crea();
        const schede = await (await pagina.getHarness(MatButtonToggleGroupHarness)).getToggles();

        expect(await Promise.all(schede.map((s) => s.getText()))).toEqual(['In attesa', 'Rifiutati', 'Approvati']);
    });

    it('approves only the selected events', async () => {
        await crea();
        expect(await (await pulsante(/Approva/)).isDisabled()).toBe(true);

        await (await casella('Seleziona Festa della birra')).check();
        await (await pulsante(/Approva/)).click();

        expect(servizio.approva).toHaveBeenCalledWith(['b']);
    });

    it('selects every event from the header', async () => {
        await crea();

        await (await casella('Seleziona tutti')).check();
        await (await pulsante(/Approva/)).click();

        expect(servizio.approva).toHaveBeenCalledWith(['a', 'b']);
    });

    it('sends the trimmed note from the dialog and closes it', async () => {
        await crea();
        await (await casella('Seleziona Festa della birra')).check();
        await (await pulsante(/Rifiuta…/)).click();

        await (await documento.getHarness(MatInputHarness)).setValue('  duplicato  ');
        await (await pulsante(/^Rifiuta$/)).click();

        expect(servizio.rifiuta).toHaveBeenCalledWith(['b'], 'duplicato');
        expect(await documento.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    });

    it('keeps the dialog and the note when the server refuses', async () => {
        servizio.rifiuta.mockRejectedValue(new HttpErrorResponse({ status: 500 }));
        await crea();
        const messaggi = vi.spyOn(TestBed.inject(NotificheService), 'mostra');
        await (await casella('Seleziona Festa della birra')).check();
        await (await pulsante(/Rifiuta…/)).click();
        await (await documento.getHarness(MatInputHarness)).setValue('duplicato');

        await (await pulsante(/^Rifiuta$/)).click();

        expect(messaggi).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error' }));
        expect(await documento.getAllHarnesses(MatDialogHarness)).toHaveLength(1);
        expect(await (await documento.getHarness(MatInputHarness)).getValue()).toBe('duplicato');
    });
});
