import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project, ProjectType } from '../data/content';
import { I18nService } from '../i18n/i18n.service';
import { BP_TEXT, ZONES, ZoneId } from './bp-text';
import { BlueprintScene } from './blueprint-scene';

@Component({
  selector: 'app-blueprint',
  imports: [RouterLink],
  templateUrl: './blueprint.page.html',
  styleUrl: './blueprint.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlueprintPage implements AfterViewInit, OnDestroy {
  private readonly i18n = inject(I18nService);
  private readonly zone = inject(NgZone);
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  readonly ui = this.i18n.ui;
  readonly text = computed(() => BP_TEXT[this.i18n.lang()]);
  readonly zones = ZONES;

  readonly ready = signal(false);
  readonly webglOk = signal(true);
  readonly hovered = signal<ZoneId | null>(null);
  readonly sheetId = signal<ZoneId | null>(null);
  readonly sheetIndex = computed(() => ZONES.findIndex((z) => z.id === this.sheetId()) + 1);
  readonly room = computed(() => {
    const id = this.sheetId();
    return id ? (this.i18n.rooms().find((r) => r.id === id) ?? null) : null;
  });
  readonly coarse = signal(false);

  private scene?: BlueprintScene;
  private openTimer = 0;
  private lastFocus: HTMLElement | null = null;
  private readonly reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.coarse.set(window.matchMedia('(pointer: coarse)').matches);
    // El idioma cambia los textos pintados en el plano.
    effect(() => {
      this.scene?.setText(this.text());
    });
  }

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      try {
        this.scene = new BlueprintScene(
          this.host().nativeElement,
          {
            onHover: (id) => this.zone.run(() => this.hovered.set(id)),
            onOpen: (id) => this.zone.run(() => this.openSheet(id, false)),
            onReady: () => this.zone.run(() => this.ready.set(true)),
          },
          this.reduced,
        );
        this.scene.setText(this.text());
      } catch {
        this.webglOk.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.openTimer);
    this.scene?.dispose();
  }

  /** Proyectos de un tipo (full stack, front-end...). */
  byType(projects: Project[], type: ProjectType): Project[] {
    return projects.filter((p) => p.type === type);
  }

  /** Abre una zona desde el menú (la escena aún no se ha acercado). */
  open(id: ZoneId): void {
    this.openSheet(id, true);
  }

  hover(id: ZoneId | null): void {
    this.scene?.setExternalHover(id);
  }

  close(): void {
    window.clearTimeout(this.openTimer);
    this.sheetId.set(null);
    this.scene?.blur();
    this.lastFocus?.focus();
    this.lastFocus = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.sheetId() !== null) {
      this.close();
    }
  }

  private openSheet(id: ZoneId, moveCamera: boolean): void {
    if (moveCamera) {
      this.scene?.focus(id);
    }
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.clearTimeout(this.openTimer);
    // La hoja se despliega cuando la cámara ya se ha acercado.
    this.openTimer = window.setTimeout(
      () => {
        this.sheetId.set(id);
        window.setTimeout(() => this.closeButton()?.nativeElement.focus(), 60);
      },
      this.reduced ? 0 : 650,
    );
  }
}
