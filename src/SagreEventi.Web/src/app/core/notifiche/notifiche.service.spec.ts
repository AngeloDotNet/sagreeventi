import { TestBed } from '@angular/core/testing';
import { NotificheService } from './notifiche.service';

describe('NotificheService', () => {
    const crea = () => TestBed.inject(NotificheService);

    it('stacks the messages in order, without replacing the previous ones', () => {
        const servizio = crea();

        servizio.mostra({ severity: 'success', summary: 'Prima' });
        servizio.mostra({ severity: 'error', summary: 'Seconda', sticky: true });

        expect(servizio.attive().map((n) => n.summary)).toEqual(['Prima', 'Seconda']);
    });

    it('closes only the requested message', () => {
        const servizio = crea();
        servizio.mostra({ severity: 'success', summary: 'Prima' });
        servizio.mostra({ severity: 'success', summary: 'Seconda' });

        servizio.chiudi(servizio.attive()[0].id);

        expect(servizio.attive().map((n) => n.summary)).toEqual(['Seconda']);
    });

    it('ignores an unknown identifier', () => {
        const servizio = crea();
        servizio.mostra({ severity: 'info', summary: 'Prima' });

        servizio.chiudi(99);

        expect(servizio.attive()).toHaveLength(1);
    });
});
