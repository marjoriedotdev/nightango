# Moon

The moon at its real phase for a given moment, computed on the device.

`date` defaults to now; `phase` (0 for new moon to 1) draws a fixed phase instead, such as `index / 8` for an entry of `Torch.moonNames`. The phase is the same everywhere on Earth; a `moon-south` class on the root turns every moon half a turn, as seen from the southern hemisphere. `Torch.moonPhase(date)` returns `{ phase, lit, name }` for text: phase from 0 (new) to 1, lit from 0 to 1, name such as Waxing gibbous.

- Decorative by default. Pass `label: true` to name the phase and its lit part (Waxing gibbous, 82% lit), or a text of your own.
- The lit side runs from `moon-lit-top` to `moon-lit-bottom` (flat moonlight at night, sunrise gold to coral at dawn).
- The face shows the seas of the near side (`moon-maria`), its bright craters, rays and highlands (`moon-crater`), and darkens toward the edge (`moon-limb`).
- The dark side is the same face under `moon-night`, a veil that fades over the terminator: a new moon still shows its seas, as in earthshine.
- The seas and the bright ground come from a photograph of the near side, used only as a mask: every color is a token. Under 40px the moon uses a smaller, softer copy of it.
- The masks are shared: the first moon adds one hidden svg to its document or shadow root and every moon points to it. Pass `standalone` for a moon that leaves the page, such as a serialized tab icon: it then carries its own masks.
- Moon imagery: NASA/GSFC/Arizona State University (Lunar Reconnaissance Orbiter). Keep this credit where the product lists its sources.
- 30 for the Nightango mark, 12 in day dividers.
