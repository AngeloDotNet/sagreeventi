import { Provider } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatDateFormats, NativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

/** Display format handled here as `dd/mm/yyyy`; every other format is left to the native adapter. */
const CAMPO = 'campo';
const DATA_SCRITTA = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

/** Date adapter for typing and showing dates as `dd/mm/yyyy`, with the week starting on Monday. */
export class AdattatoreDataItaliano extends NativeDateAdapter {
    override getFirstDayOfWeek(): number {
        return 1;
    }

    /** `null` for an empty field, an invalid date for text that is not an existing `dd/mm/yyyy` day. */
    override parse(value: unknown): Date | null {
        const testo = typeof value === 'string' ? value.trim() : '';
        if (!testo) return null;
        const parti = DATA_SCRITTA.exec(testo);
        if (!parti) return this.invalid();
        const [giorno, mese, anno] = [Number(parti[1]), Number(parti[2]), Number(parti[3])];
        const data = new Date(2000, 0, 1);
        data.setFullYear(anno, mese - 1, giorno);
        return data.getDate() === giorno && data.getMonth() === mese - 1 ? data : this.invalid();
    }

    override format(date: Date, displayFormat: unknown): string {
        if (displayFormat !== CAMPO) return super.format(date, displayFormat as object);
        const due = (n: number): string => String(n).padStart(2, '0');
        return `${due(date.getDate())}/${due(date.getMonth() + 1)}/${date.getFullYear()}`;
    }
}

const FORMATI: MatDateFormats = {
    parse: { dateInput: CAMPO },
    display: {
        dateInput: CAMPO,
        monthYearLabel: { year: 'numeric', month: 'short' },
        dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
        monthYearA11yLabel: { year: 'numeric', month: 'long' },
    },
};

/** Italian labels of the calendar, read by screen readers. */
export class EtichetteCalendario extends MatDatepickerIntl {
    override calendarLabel = 'Calendario';
    override openCalendarLabel = 'Apri il calendario';
    override closeCalendarLabel = 'Chiudi il calendario';
    override prevMonthLabel = 'Mese precedente';
    override nextMonthLabel = 'Mese successivo';
    override prevYearLabel = 'Anno precedente';
    override nextYearLabel = 'Anno successivo';
    override prevMultiYearLabel = 'Anni precedenti';
    override nextMultiYearLabel = 'Anni successivi';
    override switchToMonthViewLabel = 'Scegli il giorno';
    override switchToMultiYearViewLabel = 'Scegli mese e anno';
}

/** Providers for a component with Italian date fields. */
export function provideDateItaliane(): Provider[] {
    return [
        { provide: MAT_DATE_LOCALE, useValue: 'it-IT' },
        { provide: DateAdapter, useClass: AdattatoreDataItaliano },
        { provide: MAT_DATE_FORMATS, useValue: FORMATI },
        { provide: MatDatepickerIntl, useClass: EtichetteCalendario },
    ];
}
