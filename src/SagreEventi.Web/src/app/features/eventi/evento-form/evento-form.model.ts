import { AbstractControl, NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MAX_INDIRIZZO, gradoValido, senzaCaratteriDiControllo } from '../../../core/evento-utils/evento-utils';

/** Nome di un campo del form evento. */
export type CampoForm =
  'nomeEvento' | 'cittaEvento' | 'indirizzo' | 'dataInizioEvento' | 'dataFineEvento' | 'latitudine' | 'longitudine' | 'descrizioneEvento';

/** Numero di un passo del form (1 = cosa e quando, 2 = dove, 3 = descrizione e invio). */
export type PassoForm = 1 | 2 | 3;

/** Campi del form raggruppati per passo. */
export const CAMPI_PASSO: Record<PassoForm, readonly CampoForm[]> = {
  1: ['nomeEvento', 'cittaEvento', 'dataInizioEvento', 'dataFineEvento'],
  2: ['indirizzo', 'latitudine', 'longitudine'],
  3: ['descrizioneEvento'],
};

export const ULTIMO_PASSO: PassoForm = 3;

/** La fine non può precedere l'inizio. */
const intervalloDate: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const inizio = c.get('dataInizioEvento')?.value as Date | null;
  const fine = c.get('dataFineEvento')?.value as Date | null;
  return inizio && fine && fine.getTime() < inizio.getTime() ? { intervallo: true } : null;
};

/** Latitudine e longitudine vanno indicate insieme, oppure lasciate vuote entrambe. */
const coppiaCoordinate: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const latitudine = c.get('latitudine')?.value as number | null;
  const longitudine = c.get('longitudine')?.value as number | null;
  return (latitudine === null) !== (longitudine === null) ? { coppiaCoordinate: true } : null;
};

/** Indirizzo senza caratteri di controllo (a capo, tabulazioni e simili). La lunghezza è un validatore a parte. */
const indirizzoSicuro: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  senzaCaratteriDiControllo(String(c.value ?? '')) ? null : { caratteriNonValidi: true };

/** Un grado (latitudine o longitudine) nei limiti e con al massimo 6 decimali, come sul server. */
const gradi =
  (limite: number): ValidatorFn =>
  (c: AbstractControl): ValidationErrors | null => {
    const valore = c.value as number | null;
    return valore === null || gradoValido(valore, limite) ? null : { gradi: true };
  };

/** Crea il form dell'evento, con i validatori dei campi e quelli di gruppo. */
export const creaFormEvento = (fb: NonNullableFormBuilder) =>
  fb.group(
    {
      nomeEvento: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      cittaEvento: ['', [Validators.required, Validators.maxLength(100)]],
      indirizzo: ['', [Validators.maxLength(MAX_INDIRIZZO), indirizzoSicuro]],
      dataInizioEvento: fb.control<Date | null>(null, Validators.required),
      dataFineEvento: fb.control<Date | null>(null, Validators.required),
      latitudine: fb.control<number | null>(null, gradi(90)),
      longitudine: fb.control<number | null>(null, gradi(180)),
      descrizioneEvento: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(4000)]],
    },
    { validators: [intervalloDate, coppiaCoordinate] },
  );

/** Form dell'evento, condiviso tra il componente della pagina e i suoi tre passi. */
export type EventoFormGroup = ReturnType<typeof creaFormEvento>;

/** Valori grezzi del form, usati dal riepilogo. */
export type ValoriEvento = ReturnType<EventoFormGroup['getRawValue']>;
