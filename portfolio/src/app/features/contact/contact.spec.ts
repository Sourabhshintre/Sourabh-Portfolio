import { TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact form', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [Contact] }).compileComponents();
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#contact-${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
      await new Promise((r) => setTimeout(r, 0));
      await fixture.whenStable();
    };
    return { fixture, el, type, submit };
  }

  it('labels every field', async () => {
    const { el } = await setup();
    for (const id of ['name', 'email', 'subject', 'message']) {
      expect(el.querySelector(`label[for="contact-${id}"]`), id).toBeTruthy();
    }
  });

  it('shows linked, human error messages when submitted empty', async () => {
    const { el, submit } = await setup();
    await submit();
    const errors = [...el.querySelectorAll('.field__error')].map((e) => e.textContent?.trim());
    expect(errors).toContain('Please add your name.');
    expect(errors).toContain('Please add your email so I can reply.');
    expect(errors).toContain('Please write a short message.');
    const name = el.querySelector('#contact-name')!;
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(name.getAttribute('aria-describedby')).toBe('contact-name-error');
  });

  it('rejects a malformed email and a too-short message', async () => {
    const { el, type, submit } = await setup();
    await type('name', 'Ada');
    await type('email', 'not-an-email');
    await type('message', 'Too short');
    await submit();
    const errors = el.textContent ?? '';
    expect(errors).toContain("That email address doesn't look quite right.");
    expect(errors).toContain('at least 20 characters');
  });

  it('never pretends to send when no backend is configured', async () => {
    const { el, type, submit } = await setup();
    await type('name', 'Ada Lovelace');
    await type('email', 'ada@example.com');
    await type('message', 'Would love to talk about a cloud engineering role.');
    await submit();

    expect(el.textContent).toContain("it hasn't been sent");
    const mailto = el.querySelector<HTMLAnchorElement>('a[href^="mailto:"].btn')!;
    expect(mailto.getAttribute('href')).toContain('sourabhshintre7171%40gmail.com'.replace('%40', '@'));
    expect(decodeURIComponent(mailto.getAttribute('href')!)).toContain('Would love to talk about a cloud engineering role.');
  });
});
