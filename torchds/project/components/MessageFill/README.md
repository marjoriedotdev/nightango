# MessageFill

One background behind neighbour message rows: a mention, a channel or a member background spans the rows as a single block.

Wrap every row that shows a background in a fill, alone or with the neighbour rows that show the same one. The rows inside give up their side margins, their hover and their own background, so the fill reads as one block from its first row to its last.

- `mention` gives the fill the mention light, for messages that name the viewer.
- `style` sets a background color or custom properties, `className` an app background such as a channel tint.
- `image` is drawn once behind all the rows and under their text, such as a member's message background image. It is clipped to the fill, so it spans the rows instead of repeating in each one.
- `compact` gives the fill the smaller corners of compact rows.
- A row's `highlight` stays above the fill.
