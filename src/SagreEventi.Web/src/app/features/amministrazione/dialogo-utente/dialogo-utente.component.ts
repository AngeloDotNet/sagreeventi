import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { AdminUtentiService, UtenteAdmin, messaggioErroreApi } from '../../../core/admin-utenti/admin-utenti.service';
import { AuthService } from '../../../core/auth/auth.service';
import { MessaggioComponent } from '../../../shared/messaggio/messaggio.component';

/** `utente` is `null` for a new user; `sonoIo` says that the signed-in user is editing their own account. */
export interface DatiDialogoUtente {
    utente: UtenteAdmin | null;
    sonoIo: boolean;
    ruoli: string[];
}

/** Creates or edits a user. Closes with `true` once saved; a refused save stays open with the reason. */
@Component({
    selector: 'app-dialogo-utente',
    imports: [
        FormsModule,
        MatButtonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MessaggioComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './dialogo-utente.component.html',
    styleUrl: './dialogo-utente.component.css',
})
export class DialogoUtenteComponent {
    private readonly servizio = inject(AdminUtentiService);
    private readonly auth = inject(AuthService);
    private readonly riferimento = inject<MatDialogRef<DialogoUtenteComponent, boolean>>(MatDialogRef);
    protected readonly dati = inject<DatiDialogoUtente>(MAT_DIALOG_DATA);

    protected readonly email = signal(this.dati.utente?.email ?? '');
    protected readonly password = signal('');
    protected readonly ruoliScelti = signal<string[]>([...(this.dati.utente?.ruoli ?? [])]);
    protected readonly mostraPassword = signal(false);
    protected readonly occupato = signal(false);
    protected readonly errore = signal<string | null>(null);

    protected async salva(): Promise<void> {
        const modifiche = { email: this.email().trim(), password: this.password(), ruoli: this.ruoliScelti() };
        const esistente = this.dati.utente;
        this.occupato.set(true);
        this.errore.set(null);
        try {
            if (esistente) {
                await this.servizio.modifica(esistente.id, modifiche);
                // Se ho modificato me stesso (email) riallineo la sessione
                if (this.dati.sonoIo) await this.auth.aggiornaUtente();
            } else {
                await this.servizio.crea(modifiche);
            }
            this.riferimento.close(true);
        } catch (err) {
            this.errore.set(messaggioErroreApi(err, 'Salvataggio non riuscito.'));
        } finally {
            this.occupato.set(false);
        }
    }
}
