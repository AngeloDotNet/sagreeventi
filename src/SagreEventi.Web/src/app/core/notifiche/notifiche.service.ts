import { Injectable, signal } from '@angular/core';

/** A message to show to the user. */
export interface Notifica {
    severity: 'success' | 'info' | 'error';
    summary: string;
    detail?: string;
    /** Milliseconds before the message closes by itself (default 3000). */
    life?: number;
    /** The message stays until the user closes it. */
    sticky?: boolean;
}

/** A shown message, with the identifier used to close it. */
export type NotificaAttiva = Notifica & { id: number };

/** Messages stacked on screen: a new one never replaces the previous ones. */
@Injectable({ providedIn: 'root' })
export class NotificheService {
    private readonly _attive = signal<readonly NotificaAttiva[]>([]);
    private prossimoId = 0;

    /** Messages currently on screen, oldest first. */
    readonly attive = this._attive.asReadonly();

    /** Adds a message to the stack. */
    mostra(notifica: Notifica): void {
        this._attive.update((lista) => [...lista, { ...notifica, id: ++this.prossimoId }]);
    }

    /** Removes a message from the stack. */
    chiudi(id: number): void {
        this._attive.update((lista) => lista.filter((n) => n.id !== id));
    }
}
