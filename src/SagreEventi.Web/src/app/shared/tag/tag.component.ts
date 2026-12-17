import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type GravitaTag = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/** Small rounded label for the state of an event or the role of a user. */
@Component({
    selector: 'app-tag',
    templateUrl: './tag.component.html',
    styleUrl: './tag.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[attr.data-gravita]': 'gravita()' },
})
export class TagComponent {
    readonly testo = input.required<string>();
    readonly gravita = input<GravitaTag>('secondary');
}
