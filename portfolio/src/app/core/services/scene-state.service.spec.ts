import { TestBed } from '@angular/core/testing';
import { SceneStateService } from './scene-state.service';

describe('SceneStateService', () => {
  let scene: SceneStateService;

  beforeEach(() => {
    scene = TestBed.inject(SceneStateService);
  });

  it('opens a panel and focuses the matching 3D object', () => {
    scene.openPanel('projects');
    expect(scene.isPanelOpen()).toBe(true);
    expect(scene.focusedObject()?.id).toBe('folders');
  });

  it('enters and leaves the focused phase only when the scene is interactive', () => {
    scene.openPanel('about');
    expect(scene.phase()).toBe('idle');
    scene.closePanel();

    scene.setPhase('ready');
    scene.openPanel('about');
    expect(scene.phase()).toBe('focused');
    scene.closePanel();
    expect(scene.phase()).toBe('ready');
    expect(scene.focusedObject()).toBeNull();
  });

  it('cycles through sections with wrap-around', () => {
    scene.openPanel('contact');
    scene.stepPanel(1);
    expect(scene.activePanel()).toBe('about');
    scene.stepPanel(-1);
    expect(scene.activePanel()).toBe('contact');
  });

  it('clamps load progress to 0…1', () => {
    scene.setLoadProgress(1.7);
    expect(scene.loadProgress()).toBe(1);
    scene.setLoadProgress(-2);
    expect(scene.loadProgress()).toBe(0);
  });
});
