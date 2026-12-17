import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

/** What the dialog needs: the texts depend on the events being approved (withdrawal) or not (rejection). */
export interface DatiRifiuto {
    ritiro: boolean;
    quanti: number;
    maxMotivo: number;
    /** Sends the action with the note; `false` keeps the dialog open, with the note, to try again. */
    conferma: (motivo: string) => Promise<boolean>;
}

/** Asks for the optional staff note before rejecting or withdrawing the selected events. */
@Component({
    selector: 'app-dialogo-rifiuto',
    imports: [FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './dialogo-rifiuto.component.html',
    styleUrl: './dialogo-rifiuto.component.css',
})
export class DialogoRifiutoComponent {
    protected readonly dati = inject<DatiRifiuto>(MAT_DIALOG_DATA);
    private readonly riferimento = inject<MatDialogRef<DialogoRifiutoComponent>>(MatDialogRef);

    protected readonly motivo = signal('');
    protected readonly occupato = signal(false);

    protected readonly avviso = computed(() => {
        const { ritiro, quanti } = this.dati;
        const cosa = quanti === 1 ? '1 evento' : `${quanti} eventi`;
        const sparizione = ritiro ? ' Spariranno dagli elenchi di tutti alla prossima sincronizzazione.' : '';
        return `Stai ${ritiro ? 'ritirando' : 'rifiutando'} ${cosa}.${sparizione} Chi li ha segnalati non riceverà nessuna comunicazione.`;
    });

    protected async conferma(): Promise<void> {
        this.occupato.set(true);
        try {
            if (await this.dati.conferma(this.motivo().trim())) this.riferimento.close();
        } finally {
            this.occupato.set(false);
        }
    }
}
