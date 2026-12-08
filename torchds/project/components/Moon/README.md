# Moon

The moon at its real phase for a given moment, computed on the device.

`date` defaults to now; `phase` (0 for new moon to 1) draws a fixed phase instead, such as `index / 8` for an entry of `Torch.moonNames`. The phase is the same everywhere on Earth; a `moon-south` class on the root turns every moon half a turn, as seen from the southern hemisphere. `Torch.moonPhase(date)` returns `{ phase, lit, name }` for text: phase from 0 (new) to 1, lit from 0 to 1, name such as Waxing gibbous.

- Decorative by default. Pass `label: true` to name the phase and its lit part (Waxing gibbous, 82% lit), or a text of your own.
- The lit side runs from `moon-lit-top` to `moon-lit-bottom` (flat moonlight at night, sunrise gold to coral at dawn), the dark side is `moon-shade`.
- At night the lit side shows the seas of the near side (`moon-maria`), its bright craters and southern highlands (`moon-crater`), and darkens toward the edge and the terminator (`moon-limb`). These tokens are transparent at dawn.
- From 40px up it also shows the rays of Tycho and three smaller craters, which would be less than a pixel on a small moon.
- 30 for the Nightango mark, 12 in day dividers.
