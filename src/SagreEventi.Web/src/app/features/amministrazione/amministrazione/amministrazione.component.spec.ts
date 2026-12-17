import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { AdminUtentiService } from '../../../core/admin-utenti/admin-utenti.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfermaService } from '../../../core/conferma/conferma.service';
import { AmministrazioneComponent } from './amministrazione.component';

describe('AmministrazioneComponent', () => {
    let fixture: ComponentFixture<AmministrazioneComponent>;
    let documento: HarnessLoader;
    let servizio: Record<'utenti' | 'ruoli' | 'crea' | 'modifica' | 'elimina', ReturnType<typeof vi.fn>>;
    let aggiornaUtente: ReturnType<typeof vi.fn>;
    let chiedi: ReturnType<typeof vi.fn>;

    const pulsante = (selettore: string) => documento.getHarness(MatButtonHarness.with({ selector: selettore }));
    const conTesto = (testo: RegExp) => documento.getHarness(MatButtonHarness.with({ text: testo }));
    const campo = (id: string) => documento.getHarness(MatInputHarness.with({ selector: `#${id}` }));
    const dialoghi = () => documento.getAllHarnesses(MatDialogHarness);

    beforeEach(async () => {
        servizio = {
            utenti: vi.fn().mockResolvedValue([
                { id: '1', email: 'admin@example.org', ruoli: ['Admin'] },
                { id: '2', email: 'editor@example.org', ruoli: ['Editor'] },
            ]),
            ruoli: vi.fn().mockResolvedValue(['Admin', 'Editor']),
            crea: vi.fn().mockResolvedValue({}),
            modifica: vi.fn().mockResolvedValue({}),
            elimina: vi.fn().mockResolvedValue(undefined),
        };
        aggiornaUtente = vi.fn().mockResolvedValue(undefined);
        chiedi = vi.fn().mockResolvedValue(true);
        TestBed.configureTestingModule({
            imports: [MatIconTestingModule],
            providers: [
                { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
                { provide: AdminUtentiService, useValue: servizio },
                { provide: AuthService, useValue: { email: () => 'admin@example.org', aggiornaUtente } },
                { provide: ConfermaService, useValue: { chiedi } },
            ],
        });
        fixture = TestBed.createComponent(AmministrazioneComponent);
        documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
        await fixture.whenStable();
    });

    it('lists the users and does not let the administrator delete themselves', async () => {
        const tabella = await documento.getHarness(MatTableHarness);

        expect(await tabella.getRows()).toHaveLength(2);
        expect(await (await pulsante('[aria-label="Elimina admin@example.org"]')).isDisabled()).toBe(true);
        expect(await (await pulsante('[aria-label="Elimina editor@example.org"]')).isDisabled()).toBe(false);
    });

    it('creates a user with the chosen roles and reloads the list', async () => {
        await (await conTesto(/Nuovo utente/)).click();
        expect(await (await conTesto(/Salva/)).isDisabled()).toBe(true);

        await (await campo('u-email')).setValue('  nuovo@example.org ');
        await (await campo('u-password')).setValue('Segreta-di-prova-1');
        await (await documento.getHarness(MatSelectHarness)).clickOptions({ text: 'Editor' });
        await (await conTesto(/Salva/)).click();

        expect(servizio.crea).toHaveBeenCalledWith({ email: 'nuovo@example.org', password: 'Segreta-di-prova-1', ruoli: ['Editor'] });
        expect(await dialoghi()).toHaveLength(0);
        expect(servizio.utenti).toHaveBeenCalledTimes(2);
    });

    it('shows the password only on request', async () => {
        await (await conTesto(/Nuovo utente/)).click();
        expect(await (await campo('u-password')).getType()).toBe('password');

        await (await pulsante('[aria-label="Mostra password"]')).click();

        expect(await (await campo('u-password')).getType()).toBe('text');
    });

    it('refreshes the session when the administrator edits their own account', async () => {
        await (await pulsante('[aria-label="Modifica admin@example.org"]')).click();

        await (await conTesto(/Salva/)).click();

        expect(servizio.modifica).toHaveBeenCalledWith('1', { email: 'admin@example.org', password: '', ruoli: ['Admin'] });
        expect(aggiornaUtente).toHaveBeenCalledOnce();
    });

    it('keeps the dialog open with the reason, as plain text, when the server refuses', async () => {
        servizio.crea.mockRejectedValue(new HttpErrorResponse({ status: 400, error: { errors: { email: ['<img src=x> già usata'] } } }));
        await (await conTesto(/Nuovo utente/)).click();
        await (await campo('u-email')).setValue('editor@example.org');
        await (await campo('u-password')).setValue('Segreta-di-prova-1');

        await (await conTesto(/Salva/)).click();

        const dialogo = await (await documento.getHarness(MatDialogHarness)).getText();
        expect(dialogo).toContain('<img src=x> già usata');
        expect(document.querySelector('mat-dialog-container img')).toBeNull();
    });

    it('does not save when the dialog is cancelled', async () => {
        await (await conTesto(/Nuovo utente/)).click();

        await (await conTesto(/Annulla/)).click();

        expect(servizio.crea).not.toHaveBeenCalled();
        expect(await dialoghi()).toHaveLength(0);
    });

    it('deletes a user only after the confirmation', async () => {
        chiedi.mockResolvedValueOnce(false);
        await (await pulsante('[aria-label="Elimina editor@example.org"]')).click();
        expect(servizio.elimina).not.toHaveBeenCalled();

        await (await pulsante('[aria-label="Elimina editor@example.org"]')).click();

        expect(servizio.elimina).toHaveBeenCalledWith('2');
    });
});
