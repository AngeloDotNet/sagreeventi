import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NumeroDecimaleDirective } from './numero-decimale.directive';

@Component({
    imports: [ReactiveFormsModule, NumeroDecimaleDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: '<input appNumeroDecimale [formControl]="controllo" />',
})
class OspiteComponent {
    readonly controllo = new FormControl<number | null>(null);
}

describe('NumeroDecimaleDirective', () => {
    let fixture: ComponentFixture<OspiteComponent>;
    let campo: HTMLInputElement;

    const scrivi = (testo: string): number | null => {
        campo.value = testo;
        campo.dispatchEvent(new Event('input'));
        return fixture.componentInstance.controllo.value;
    };
    const esci = (): void => void campo.dispatchEvent(new Event('blur'));

    beforeEach(() => {
        fixture = TestBed.createComponent(OspiteComponent);
        fixture.detectChanges();
        campo = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    });

    it('shows the number with the comma', () => {
        fixture.componentInstance.controllo.setValue(-41.5);

        expect(campo.value).toBe('-41,5');
    });

    it.each([
        ['41,123456', 41.123456],
        ['41.5', 41.5],
        [' -8 ', -8],
        ['12,', 12],
    ])('reads %s', (testo, atteso) => {
        expect(scrivi(testo)).toBe(atteso);
    });

    it('is empty for no text and for a minus sign still being typed', () => {
        expect(scrivi('')).toBeNull();
        expect(scrivi('-')).toBeNull();
    });

    it('rounds to 6 decimals, the precision kept by the server', () => {
        expect(scrivi('12,123456789')).toBe(12.123457);
        esci();

        expect(campo.value).toBe('12,123457');
    });

    it.each(['abc', '1,2,3', '1e5', 'Infinity', '<img src=x>', '41,5; DROP TABLE Eventi'])(
        'gives NaN for %s and leaves the text to be corrected',
        (testo) => {
            expect(scrivi(testo)).toBeNaN();
            esci();

            expect(campo.value).toBe(testo);
            expect(fixture.componentInstance.controllo.touched).toBe(true);
        },
    );
});
