import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder shown while the content loads. Size and corners are set by the parent. */
@Component({
    selector: 'app-scheletro',
    templateUrl: './scheletro.component.html',
    styleUrl: './scheletro.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { 'aria-hidden': 'true' },
})
export class ScheletroComponent {}
