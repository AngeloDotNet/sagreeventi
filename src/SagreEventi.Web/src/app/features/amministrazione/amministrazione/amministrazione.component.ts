import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ConfermaService } from '../../../core/conferma/conferma.service';
import { NotificheService } from '../../../core/notifiche/notifiche.service';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { AdminUtentiService, UtenteAdmin, messaggioErroreApi } from '../../../core/admin-utenti/admin-utenti.service';
import { AuthService } from '../../../core/auth/auth.service';
import { MessaggioComponent } from '../../../shared/messaggio/messaggio.component';
import { TagComponent } from '../../../shared/tag/tag.component';
import { DatiDialogoUtente, DialogoUtenteComponent } from '../dialogo-utente/dialogo-utente.component';

/** Gestione di utenti e ruoli (solo Admin). I ruoli sono fissi: qui si assegnano o revocano, non si creano. */
@Component({
  selector: 'app-amministrazione',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MessaggioComponent, TagComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './amministrazione.component.html',
  styleUrl: './amministrazione.component.css',
})
export class AmministrazioneComponent implements OnInit {
  private readonly servizio = inject(AdminUtentiService);
  private readonly auth = inject(AuthService);
  private readonly conferme = inject(ConfermaService);
  private readonly messaggi = inject(NotificheService);
  private readonly dialog = inject(MatDialog);

  protected readonly colonne = ['email', 'ruoli', 'azioni'];
  protected readonly perId = (_: number, u: UtenteAdmin): string => u.id;

  protected readonly utenti = signal<UtenteAdmin[]>([]);
  protected readonly ruoliDisponibili = signal<string[]>([]);
  protected readonly caricamento = signal(false);
  protected readonly errore = signal<string | null>(null);

  ngOnInit(): void {
    void this.carica();
  }

  protected eIo(u: UtenteAdmin): boolean {
    return u.email.toLowerCase() === (this.auth.email() ?? '').toLowerCase();
  }

  protected async carica(): Promise<void> {
    this.caricamento.set(true);
    this.errore.set(null);
    try {
      const [utenti, ruoli] = await Promise.all([this.servizio.utenti(), this.servizio.ruoli()]);
      this.utenti.set(utenti);
      this.ruoliDisponibili.set(ruoli);
    } catch (err) {
      this.errore.set(messaggioErroreApi(err, 'Impossibile leggere gli utenti.'));
    } finally {
      this.caricamento.set(false);
    }
  }

  protected apriNuovo(): Promise<void> {
    return this.apri(null);
  }

  protected apriModifica(u: UtenteAdmin): Promise<void> {
    return this.apri(u);
  }

  private async apri(utente: UtenteAdmin | null): Promise<void> {
    const dati: DatiDialogoUtente = { utente, sonoIo: utente !== null && this.eIo(utente), ruoli: this.ruoliDisponibili() };
    const riferimento = this.dialog.open<DialogoUtenteComponent, DatiDialogoUtente, boolean>(DialogoUtenteComponent, {
      data: dati,
      width: '30rem',
      maxWidth: '94vw',
      panelClass: 'app-dialog',
    });
    if ((await firstValueFrom(riferimento.afterClosed())) !== true) return;
    this.messaggi.mostra({ severity: 'success', summary: utente ? 'Utente aggiornato' : 'Utente creato', life: 4000 });
    await this.carica();
  }

  protected async chiediEliminazione(u: UtenteAdmin): Promise<void> {
    const confermato = await this.conferme.chiedi({
      titolo: "Eliminare l'utente?",
      messaggio: `«${u.email}» non potrà più accedere. L'operazione non si può annullare.`,
      conferma: 'Elimina',
    });
    if (confermato) await this.elimina(u);
  }

  private async elimina(u: UtenteAdmin): Promise<void> {
    try {
      await this.servizio.elimina(u.id);
      this.messaggi.mostra({ severity: 'success', summary: 'Utente eliminato', life: 4000 });
      await this.carica();
    } catch (err) {
      this.messaggi.mostra({ severity: 'error', summary: 'Eliminazione non riuscita', detail: messaggioErroreApi(err, 'Riprova tra poco.'), life: 7000 });
    }
  }
}
