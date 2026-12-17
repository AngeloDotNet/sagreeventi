import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { ICONE, IconeService } from './icone.service';

describe('IconeService', () => {
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }));

    it('registers every icon with a relative address of the app itself', () => {
        TestBed.inject(IconeService).registra();
        const registro = TestBed.inject(MatIconRegistry);

        for (const nome of ICONE) registro.getNamedSvgIcon(nome).subscribe();

        const http = TestBed.inject(HttpTestingController);
        for (const nome of ICONE) http.expectOne(`icons/ui/${nome}.svg`).flush('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
        http.verify();
    });
});
