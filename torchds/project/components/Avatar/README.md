# Avatar

Profile picture or initials on a color derived from the username, with optional presence.

Pass `src` to show a profile picture. While it loads, the avatar is a skeleton that shimmers in step with the others, without initials; the picture then fades in, and shows at once when the page already loaded it. If it fails (account without a picture, guest), the color and initials fade in instead; a failed URL is not requested again on the same page. Pass `referrerPolicy: 'no-referrer'` for a picture from another site than Chatango. `onLoad` is called each time the picture loads, to offer actions that need it, such as opening the full photo.

Pass `name`; the color comes from a fixed palette of eight tones, 45° apart in hue at one lightness, so a user keeps the same color everywhere and the initials hold 4.5:1 on each. `status` is online, idle or offline, drawn as a moon phase: full moon, crescent, new moon outline. The shape carries the state, so it reads without color, yet it is never the only cue: where one person is shown, write the status next to the avatar (Online, Idle, Last online …); in a list row, the dot may stand alone and the row's accessible name states the status. Set `ring` to the surface color behind the avatar so the presence dot is cut out cleanly. `square` renders a group icon. `decor` is a decorative layer drawn over the picture and under the presence, positioned against the avatar box, for seasonal costumes only: it may stick out above the avatar, never cover the initials.

Sizes:

- 16 in reply previews.
- 22 in the sidebar and in groups in common.
- 28 in every list row, with one or two lines of text: conversations, friends, members, settings lists.
- 36 in messages.
- 40 in X post cards.
- 72 in the profile panel.
- 96 in the profile dialog.
