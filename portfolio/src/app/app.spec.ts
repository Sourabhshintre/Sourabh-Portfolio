import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the skip link, navbar and information panel', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.skip-link')?.getAttribute('href')).toBe('#main');
    expect(el.querySelector('app-navbar nav[aria-label="Primary"]')).toBeTruthy();
    expect(el.querySelector('app-section-panel dialog')).toBeTruthy();
  });

  it('links the navbar résumé button to the PDF', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const resume = (fixture.nativeElement as HTMLElement).querySelector('.nav__resume');
    expect(resume?.getAttribute('href')).toBe('resume/Sourabh-Shintre-Resume.pdf');
    expect(resume?.hasAttribute('download')).toBe(true);
  });
});
