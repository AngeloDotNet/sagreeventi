import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EmptyStateComponent, IllustrazioneVuoto } from './empty-state.component';

@Component({
  imports: [EmptyStateComponent],
  template: `<app-empty-state [illustrazione]="illustrazione" titolo="Titolo di prova" testo="Testo di prova"
    ><button type="button">Azione</button></app-empty-state
  >`,
})
class HostComponent {
  illustrazione: IllustrazioneVuoto = 'festone';
}

describe('EmptyStateComponent', () => {
  const crea = (illustrazione: IllustrazioneVuoto) => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.illustrazione = illustrazione;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows title, text and the projected action', () => {
    const el = crea('festone');

    expect(el.querySelector('h2')?.textContent).toBe('Titolo di prova');
    expect(el.querySelector('p')?.textContent).toBe('Testo di prova');
    expect(el.querySelector('.empty-actions button')?.textContent).toBe('Azione');
  });

  it.each<IllustrazioneVuoto>(['festone', 'agenda', 'ricerca', 'non-trovato', 'fatto'])(
    'draws the %s illustration, hidden from assistive technology',
    (nome) => {
      const el = crea(nome);
      const svg = el.querySelector('svg.illustrazione');

      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.querySelectorAll('path, circle, rect').length).toBeGreaterThan(1);
    },
  );

  it('uses no emoji, which look different on every system', () => {
    const el = crea('non-trovato');

    expect(el.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
