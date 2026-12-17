import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PHOTO_URL, Project, ProjectType } from '../data/content';
import { I18nService } from '../i18n/i18n.service';

@Component({
  selector: 'app-classic-cv',
  templateUrl: './classic-cv.page.html',
  styleUrl: './classic-cv.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassicCvPage {
  private readonly i18n = inject(I18nService);

  readonly photo = PHOTO_URL;
  readonly ui = this.i18n.ui;
  readonly year = new Date().getFullYear();
  readonly intro = computed(() => this.i18n.rooms()[0]);
  readonly sections = computed(() => this.i18n.rooms().slice(1));
  readonly contacts = computed(() => this.i18n.rooms().find((r) => r.id === 'contacto')?.items ?? []);

  /** Proyectos de un tipo (full stack, front-end...). */
  byType(projects: Project[], type: ProjectType): Project[] {
    return projects.filter((p) => p.type === type);
  }

  /** "Front-End: JavaScript, Angular" → "Front-End" */
  term(chip: string): string {
    const i = chip.indexOf(':');
    return i > 0 ? chip.slice(0, i).trim() : chip;
  }

  /** "Front-End: JavaScript, Angular" → "JavaScript, Angular" */
  detail(chip: string): string {
    const i = chip.indexOf(':');
    return i > 0 ? chip.slice(i + 1).trim() : '';
  }
}
