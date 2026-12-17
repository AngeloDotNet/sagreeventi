import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { DateAdapter } from '@angular/material/core';
import { MatCalendar, MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';

/** Calendar header with the month navigation and, under the days, the "Oggi" and "Pulisci" buttons. */
@Component({
    selector: 'app-intestazione-calendario',
    imports: [MatButtonModule, MatDatepickerModule],
    templateUrl: './intestazione-calendario.component.html',
    styleUrl: './intestazione-calendario.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntestazioneCalendarioComponent {
    private readonly selettore = inject<MatDatepicker<Date>>(MatDatepicker);
    private readonly calendario = inject<MatCalendar<Date>>(MatCalendar);
    private readonly date = inject<DateAdapter<Date>>(DateAdapter);

    /** Today can be chosen only if it is not before the first day allowed by the field. */
    protected oggiAmmesso(): boolean {
        const minima = this.calendario.minDate;
        return !minima || this.date.compareDate(this.date.today(), minima) >= 0;
    }

    protected oggi(): void {
        // Midnight, like the days picked from the calendar: the form compares dates by time
    const adesso = this.date.today();
    this.selettore.select(this.date.createDate(this.date.getYear(adesso), this.date.getMonth(adesso), this.date.getDate(adesso)));
        this.selettore.close();
    }

    protected pulisci(): void {
        this.selettore.select(null as unknown as Date);
        this.selettore.close();
    }
}
