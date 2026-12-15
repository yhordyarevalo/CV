import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from './i18n/i18n.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly ui = this.i18n.ui;
  private readonly router = inject(Router);

  /** El PDF siempre sale del CV: desde el plano 3D se abre el CV y luego se imprime. */
  protected async print(): Promise<void> {
    if (!this.router.url.startsWith('/cv')) {
      await this.router.navigateByUrl('/cv');
      await new Promise((r) => setTimeout(r, 400));
    }
    // Los acordeones cerrados no se imprimen: se abren todos antes.
    document.querySelectorAll('details').forEach((d) => (d.open = true));
    window.print();
  }
}
