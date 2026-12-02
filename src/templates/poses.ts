export interface DemoPose {
  id: string;
  title: string;
  vibe: string;
  tip: string;
  handCue: string;
}

export const DEMO_POSES: DemoPose[] = [
  {
    id: 'y2k-peace',
    title: '2004 Digicam Peace',
    vibe: 'Retro Arcade',
    tip: 'Tilt chin slightly up, angle peace sign near cheek, look slightly above the lens.',
    handCue: '✌',
  },
  {
    id: 'iced-latte-cheers',
    title: 'Coffee Toast',
    vibe: 'Café Aesthetic',
    tip: 'Hold your coffee cup close to the foreground for depth while smiling warmly.',
    handCue: '☕',
  },
  {
    id: 'half-heart',
    title: 'LDR Half-Heart',
    vibe: 'Long Distance',
    tip: 'Make half a heart on the inner edge of your frame so your partner completes it!',
    handCue: '🫶',
  },
  {
    id: 'sunglasses-drop',
    title: 'Y2K Shades Peek',
    vibe: 'Chrome Editorial',
    tip: 'Lower sunglasses halfway down your nose bridge and give a cool deadpan look.',
    handCue: '🕶',
  },
  {
    id: 'star-frame',
    title: 'Face Frame',
    vibe: 'Cute & Playful',
    tip: 'Frame your chin with both hands like a vintage magazine cover.',
    handCue: '✨',
  },
  {
    id: 'candid-laugh',
    title: 'Candid Motion',
    vibe: '35mm Film',
    tip: 'Look sideways and laugh right before the 3-second beep finishes.',
    handCue: '🎞',
  },
];
