import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

/** Texts of a confirmation request. */
export interface DatiConferma {
    titolo: string;
    messaggio: string;
    /** Label of the button that performs the action. */
    conferma: string;
}

/** Content of the confirmation dialog for destructive actions. */
@Component({
    selector: 'app-conferma-dialog',
    imports: [MatDialogModule, MatButtonModule, MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './conferma-dialog.component.html',
    styleUrl: './conferma-dialog.component.css',
})
export class ConfermaDialogComponent {
    protected readonly dati = inject<DatiConferma>(MAT_DIALOG_DATA);
}
