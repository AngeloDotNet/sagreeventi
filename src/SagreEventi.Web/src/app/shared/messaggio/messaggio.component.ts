import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type GravitaMessaggio = 'success' | 'info' | 'warn' | 'error';

/** Message next to a field (plain text) or across the page (boxed). The content is projected, so it stays plain text. */
@Component({
    selector: 'app-messaggio',
    imports: [MatIconModule],
    templateUrl: './messaggio.component.html',
    styleUrl: './messaggio.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[attr.data-gravita]': 'gravita()',
        '[class.riquadro]': 'riquadro()',
        '[attr.role]': "gravita() === 'error' ? 'alert' : 'status'",
    },
})
export class MessaggioComponent {
    readonly gravita = input<GravitaMessaggio>('error');
    readonly riquadro = input(false);
    readonly icona = input<string>();
}
