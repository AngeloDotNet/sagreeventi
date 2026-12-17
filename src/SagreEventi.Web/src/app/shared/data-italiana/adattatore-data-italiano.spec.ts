import { TestBed } from '@angular/core/testing';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';
import { provideDateItaliane } from './adattatore-data-italiano';

describe('AdattatoreDataItaliano', () => {
    let date: DateAdapter<Date>;
    let formati: MatDateFormats;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: provideDateItaliane() });
        date = TestBed.inject(DateAdapter) as DateAdapter<Date>;
        formati = TestBed.inject(MAT_DATE_FORMATS);
    });

    const leggi = (testo: string): Date | null => date.parse(testo, formati.parse.dateInput);

    it('writes a day as dd/mm/yyyy', () => {
        expect(date.format(new Date(2026, 0, 5), formati.display.dateInput)).toBe('05/01/2026');
    });

    it('reads day, month and year in the Italian order', () => {
        expect(leggi('5/10/2026')).toEqual(new Date(2026, 9, 5));
        expect(leggi(' 29/02/2028 ')).toEqual(new Date(2028, 1, 29));
    });

    it('gives no date for an empty field', () => {
        expect(leggi('  ')).toBeNull();
    });

    it.each(['31/02/2026', '29/02/2027', '12/13/2026', '2026-10-05', '05/10/26', 'domani', '<script>alert(1)</script>'])(
        'refuses %s',
        (testo) => {
            expect(date.isValid(leggi(testo) as Date)).toBe(false);
        },
    );

    it('starts the week on Monday', () => {
        expect(date.getFirstDayOfWeek()).toBe(1);
    });
});
