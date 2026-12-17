import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { ConfermaService } from './conferma.service';

describe('ConfermaService', () => {
    const dati = { titolo: "Eliminare l'utente?", messaggio: '<b>a@b.it</b> non potrà più accedere.', conferma: 'Elimina' };

    beforeEach(() => TestBed.configureTestingModule({ imports: [MatIconTestingModule] }));

    afterEach(() => TestBed.inject(MatDialog).closeAll());

    const apri = async () => {
        const esito = TestBed.inject(ConfermaService).chiedi(dati);
        TestBed.tick();
        const finestra = document.querySelector('[role="alertdialog"]')!;
        const premi = (testo: string) =>
            Array.from(finestra.querySelectorAll('button'))
                .find((b) => b.textContent?.trim() === testo)!
                .click();
        return { esito, finestra, premi };
    };

    it('resolves to true only with the confirm button', async () => {
        const { esito, premi } = await apri();

        premi('Elimina');

        await expect(esito).resolves.toBe(true);
    });

    it('resolves to false with the cancel button', async () => {
        const { esito, premi } = await apri();

        premi('Annulla');

        await expect(esito).resolves.toBe(false);
    });

    it('resolves to false when the dialog is closed another way, and shows the message as text', async () => {
        const { esito, finestra } = await apri();
        expect(finestra.querySelector('b')).toBeNull();
        expect(finestra.textContent).toContain(dati.messaggio);

        TestBed.inject(MatDialog).closeAll();

        await expect(esito).resolves.toBe(false);
    });
});
