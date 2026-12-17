import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Notifica, NotificaAttiva } from '../../core/notifiche/notifiche.service';

const DURATA_PREDEFINITA_MS = 3000;

const ICONE: Record<Notifica['severity'], string> = { success: 'check', info: 'info', error: 'cancel' };

/** One message of the stack. It closes by itself unless sticky; the timer is suspended while the pointer is over it. */
@Component({
    selector: 'app-notifica',
    imports: [MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './notifica.component.html',
    styleUrl: './notifica.component.css',
    host: {
        '[class]': "'notifica notifica-' + notifica().severity",
        '(mouseenter)': 'ferma()',
        '(mouseleave)': 'avvia()',
    },
})
export class NotificaComponent implements OnInit {
    readonly notifica = input.required<NotificaAttiva>();
    readonly chiusa = output<number>();

    protected readonly icone = ICONE;
    private timer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        inject(DestroyRef).onDestroy(() => this.ferma());
    }

    ngOnInit(): void {
        this.avvia();
    }

    protected chiudi(): void {
        this.chiusa.emit(this.notifica().id);
    }

    protected avvia(): void {
        const { sticky, life } = this.notifica();
        this.ferma();
        if (!sticky) this.timer = setTimeout(() => this.chiudi(), life ?? DURATA_PREDEFINITA_MS);
    }

    protected ferma(): void {
        clearTimeout(this.timer);
    }
}
