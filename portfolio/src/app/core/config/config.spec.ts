import { INTERACTIVE_OBJECTS } from './interactive-objects.config';
import { SECTIONS, isSectionId } from './sections.config';

describe('3D navigation config', () => {
  it('gives every interactive object a unique id', () => {
    const ids = INTERACTIVE_OBJECTS.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points every panel object at a real section', () => {
    for (const object of INTERACTIVE_OBJECTS) {
      if (object.action === 'panel') expect(isSectionId(object.sectionId)).toBe(true);
    }
  });

  it('maps every section to exactly one 3D object', () => {
    for (const section of SECTIONS) {
      const matches = INTERACTIVE_OBJECTS.filter((o) => o.action === 'panel' && o.sectionId === section.id);
      expect(matches.length, `section "${section.id}"`).toBe(1);
    }
  });

  it('has exactly one résumé download object', () => {
    expect(INTERACTIVE_OBJECTS.filter((o) => o.action === 'download').length).toBe(1);
  });

  it('gives every object a tooltip label and hint', () => {
    for (const { id, label, hint } of INTERACTIVE_OBJECTS) {
      expect(label.length, id).toBeGreaterThan(2);
      expect(hint.length, id).toBeGreaterThan(2);
    }
  });
});

describe('Sections config', () => {
  it('numbers sections 01…n in order', () => {
    SECTIONS.forEach((s, i) => expect(s.index).toBe(String(i + 1).padStart(2, '0')));
  });

  it('rejects unknown section ids', () => {
    expect(isSectionId('projects')).toBe(true);
    expect(isSectionId('blog')).toBe(false);
    expect(isSectionId(undefined)).toBe(false);
  });
});
