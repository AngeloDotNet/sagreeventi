import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { MatInputModule } from '@angular/material/input';
import { provideDateItaliane } from '../data-italiana/adattatore-data-italiano';
import { IntestazioneCalendarioComponent } from './intestazione-calendario.component';

@Component({
    imports: [ReactiveFormsModule, MatDatepickerModule, MatInputModule],
    providers: [provideDateItaliane()],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <mat-form-field>
            <input matInput [formControl]="data" [matDatepicker]="calendario" [min]="minima" />
            <mat-datepicker #calendario [calendarHeaderComponent]="intestazione" />
        </mat-form-field>
    `,
})
class OspiteComponent {
    readonly data = new FormControl<Date | null>(null);
    readonly intestazione = IntestazioneCalendarioComponent;
    minima: Date | null = null;
}

describe('IntestazioneCalendarioComponent', () => {
    let fixture: ComponentFixture<OspiteComponent>;
    let documento: HarnessLoader;

    const apri = async (): Promise<MatDatepickerInputHarness> => {
        const campo = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatDatepickerInputHarness);
        await campo.openCalendar();
        return campo;
    };
    const pulsante = (testo: string) => documento.getHarness(MatButtonHarness.with({ text: testo }));

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 9, 24, 12));
        // Without animations the calendar is gone as soon as it is closed
        TestBed.configureTestingModule({ providers: [{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }] });
        fixture = TestBed.createComponent(OspiteComponent);
        documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
    });

    afterEach(() => vi.useRealTimers());

    it('chooses today and closes the calendar', async () => {
        const campo = await apri();

        await (await pulsante('Oggi')).click();

        expect(fixture.componentInstance.data.value).toEqual(new Date(2026, 9, 24));
        expect(await campo.isCalendarOpen()).toBe(false);
    });

    it('empties the field', async () => {
        fixture.componentInstance.data.setValue(new Date(2026, 9, 1));
        const campo = await apri();

        await (await pulsante('Pulisci')).click();

        expect(fixture.componentInstance.data.value).toBeNull();
        expect(await campo.getValue()).toBe('');
    });

    it('does not offer today when it is before the first day allowed', async () => {
        fixture.componentInstance.minima = new Date(2026, 10, 1);
        await apri();

        expect(await (await pulsante('Oggi')).isDisabled()).toBe(true);
    });
});
