import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ConfermaDialogComponent, DatiConferma } from '../../shared/conferma-dialog/conferma-dialog.component';

/** Asks the user to confirm a destructive action. */
@Injectable({ providedIn: 'root' })
export class ConfermaService {
    private readonly dialog = inject(MatDialog);

    /** Resolves to `true` only when the user presses the confirm button (closing the dialog counts as "no"). */
    async chiedi(dati: DatiConferma): Promise<boolean> {
        const riferimento = this.dialog.open<ConfermaDialogComponent, DatiConferma, boolean>(ConfermaDialogComponent, {
            data: dati,
            role: 'alertdialog',
            maxWidth: '94vw',
            panelClass: 'app-dialog',
        });
        return (await firstValueFrom(riferimento.afterClosed())) === true;
    }
}
