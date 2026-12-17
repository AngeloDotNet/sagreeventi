import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificheService } from '../../core/notifiche/notifiche.service';
import { NotificaComponent } from '../notifica/notifica.component';

/** Stack of the messages for the user, bottom right (full width above the navigation bar on phones). */
@Component({
    selector: 'app-notifiche',
    imports: [NotificaComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './notifiche.component.html',
    styleUrl: './notifiche.component.css',
})
export class NotificheComponent {
    protected readonly servizio = inject(NotificheService);
}
