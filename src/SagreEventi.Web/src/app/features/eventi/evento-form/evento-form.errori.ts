import { AbstractControl } from '@angular/forms';
import { CampoForm } from './evento-form.model';

const OBBLIGATORI: Partial<Record<CampoForm, string>> = {
  nomeEvento: "Il nome dell'evento è obbligatorio.",
  cittaEvento: 'La città è obbligatoria.',
  dataInizioEvento: 'Indica il primo giorno.',
  dataFineEvento: "Indica l'ultimo giorno.",
  descrizioneEvento: 'La descrizione è obbligatoria.',
};

/** Messaggio di errore di un campo, o `null` se il campo è valido o l'utente non l'ha ancora toccato. */
export const messaggioErrore = (controllo: AbstractControl, nome: CampoForm): string | null => {
  if (!controllo.invalid || !(controllo.touched || controllo.dirty)) return null;
  if (controllo.hasError('required')) return OBBLIGATORI[nome] ?? null;
  if (controllo.hasError('caratteriNonValidi')) return "L'indirizzo contiene caratteri non ammessi, come a capo o tabulazioni.";
  if (controllo.hasError('gradi')) {
    return nome === 'latitudine'
      ? 'La latitudine va da -90 a 90, con al massimo 6 decimali.'
      : 'La longitudine va da -180 a 180, con al massimo 6 decimali.';
  }
  const min = controllo.getError('minlength') as { requiredLength: number } | null;
  if (min) return `Servono almeno ${min.requiredLength} caratteri.`;
  const max = controllo.getError('maxlength') as { requiredLength: number } | null;
  if (max) return `Al massimo ${max.requiredLength} caratteri.`;
  return null;
};
