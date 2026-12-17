import { Directive, ElementRef, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const NUMERO = /^-?\d+([.,]\d*)?$/;
const DECIMALI = 1_000_000;

/**
 * Text field for a decimal number, written with the comma (a dot is accepted too).
 * The value is `null` when empty, `NaN` when the text is not a number, otherwise the number rounded to 6 decimals.
 */
@Directive({
    selector: 'input[appNumeroDecimale]',
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumeroDecimaleDirective), multi: true }],
    host: {
        inputmode: 'decimal',
        '(input)': 'scritto()',
        '(blur)': 'uscita()',
    },
})
export class NumeroDecimaleDirective implements ControlValueAccessor {
    private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
    private valore: number | null = null;
    private cambiato: (valore: number | null) => void = () => undefined;
    private toccato: () => void = () => undefined;

    writeValue(valore: number | null): void {
        this.valore = valore;
        this.campo.value = formatta(valore);
    }

    registerOnChange(fn: (valore: number | null) => void): void {
        this.cambiato = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.toccato = fn;
    }

    setDisabledState(disabilitato: boolean): void {
        this.campo.disabled = disabilitato;
    }

    protected scritto(): void {
        this.valore = leggi(this.campo.value);
        this.cambiato(this.valore);
    }

    /** Leaving the field shows the number as it is stored; text that is not a number stays, so it can be corrected. */
    protected uscita(): void {
        if (this.valore !== null && !Number.isNaN(this.valore)) this.campo.value = formatta(this.valore);
        this.toccato();
    }
}

function leggi(testo: string): number | null {
    const pulito = testo.trim();
    if (pulito === '' || pulito === '-') return null;
    if (!NUMERO.test(pulito)) return Number.NaN;
    return Math.round(Number(pulito.replace(',', '.')) * DECIMALI) / DECIMALI;
}

function formatta(valore: number | null): string {
    return valore === null || Number.isNaN(valore) ? '' : String(valore).replace('.', ',');
}
