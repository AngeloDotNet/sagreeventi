import { Injectable, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

/** Local SVG icons in public/icons/ui (Material Symbols, Apache-2.0, plus the four seasonal ones drawn for this app). */
export const ICONE = [
    'add',
    'calendar_today',
    'cancel',
    'check',
    'close',
    'dark_mode',
    'download',
    'grid_view',
    'home',
    'inbox',
    'info',
    'light_mode',
    'logout',
    'more_vert',
    'person',
    'settings',
    'sync',
    'warning',
    'wifi_off',
    'search',
    'arrow_back',
    'arrow_forward',
    'schedule',
    'cloud_upload',
    'open_in_new',
    'calendar_add_on',
    'location_on',
    'share',
    'edit',
    'keyboard_arrow_up',
    'keyboard_arrow_down',
    'visibility',
    'visibility_off',
    'login',
    'check_box',
    'group',
    'palette',
    'description',
    'code',
    'refresh',
    'person_add',
    'delete',
    'format_list_bulleted',
    'albero',
    'ombrellone',
    'uovo',
    'zucca',
] as const;

/** Makes the local icons available to `<mat-icon svgIcon="name">`. */
@Injectable({ providedIn: 'root' })
export class IconeService {
    private readonly registro = inject(MatIconRegistry);
    private readonly sanitizer = inject(DomSanitizer);

    registra(): void {
        for (const nome of ICONE) {
            // Trusted on purpose: the address is built only from the constant list above, never from user or server data.
            // It is relative, so the auth interceptor never adds the token to it
            this.registro.addSvgIcon(nome, this.sanitizer.bypassSecurityTrustResourceUrl(`icons/ui/${nome}.svg`));
        }
    }
}
