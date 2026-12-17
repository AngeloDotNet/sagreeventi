import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Available drawings, all in the style of the app logo. */
export type IllustrazioneVuoto = 'festone' | 'agenda' | 'ricerca' | 'non-trovato' | 'fatto';

/** Empty or error state: a drawing, a title, a short text and, projected, the actions. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
})
export class EmptyStateComponent {
  readonly illustrazione = input<IllustrazioneVuoto>('festone');
  readonly titolo = input.required<string>();
  readonly testo = input('');
}
