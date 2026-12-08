import { CameraPreset, InteractiveObjectConfig } from '../models/scene.model';

/**
 * Every clickable thing in the 3D workstation. Adding an object = one entry here
 * plus a prop builder in three-d/world/props.ts. Camera framing and hotspot
 * positions are derived from each prop's bounds; add `camera` / `anchor` to an
 * entry only to override them. Units are metres, Y-up (desk top at y = 0.74).
 */

/** Hero framing; on wide screens the view is shifted so the desk sits on the right. */
export const HERO_CAMERA: CameraPreset = {
  position: [2.99, 2.5, 2.6],
  target: [0.1, 1.12, -0.2],
};

/** Where the intro dolly starts: far, low and lost in the fog. */
export const INTRO_CAMERA: CameraPreset = {
  position: [5.2, 1.3, 5.6],
  target: [0, 1.0, 0],
};

export const INTERACTIVE_OBJECTS: readonly InteractiveObjectConfig[] = [
  { id: 'laptop', action: 'panel', sectionId: 'about', label: 'About me', hint: 'Open the laptop' },
  { id: 'monitors', action: 'panel', sectionId: 'skills', label: 'Skills & stack', hint: 'Look at the screens' },
  { id: 'board', action: 'panel', sectionId: 'experience', label: 'Experience', hint: 'Read the task board' },
  { id: 'folders', action: 'panel', sectionId: 'projects', label: 'Featured work', hint: 'Open the project folders' },
  { id: 'trophy', action: 'panel', sectionId: 'achievements', label: 'Achievements', hint: 'Check the trophy' },
  { id: 'bookshelf', action: 'panel', sectionId: 'education', label: 'Education', hint: 'Browse the bookshelf' },
  { id: 'phone', action: 'panel', sectionId: 'contact', label: 'Contact', hint: 'Pick up the phone' },
  { id: 'resume', action: 'download', label: 'Résumé', hint: 'Download the PDF' },
];
