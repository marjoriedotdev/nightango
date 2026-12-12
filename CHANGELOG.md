# Changelog

Changes in Nightango that you can see, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The build shows these notes in Settings, What's new, and refuses a `@version` without its section.

## [0.44.2] - 2026-12-12

### Fixed

- Loading placeholders in Meet people, Chats and Friends now take the same height as the rows that replace them, so the list no longer jumps when they load.

## [0.44.1] - 2026-12-10

### Fixed

- The moon no longer shows a thin light ring around its dark edge.

## [0.44.0] - 2026-12-08

### Changed

- The dark part of the moon is the same moon under a veil, so its seas and craters still show, even at new moon.
- At dawn the moon shows its seas and craters too, and its dark part takes a pale lilac veil.

## [0.43.2] - 2026-12-08

### Fixed

- The moon on the sign-in screen shows its seas and craters in Safari, on iPhone and iPad too.

## [0.43.1] - 2026-12-08

### Fixed

- A profile picture no longer shows the initials while it loads: the placeholder stays until the picture fades in, and the initials appear only for an account without a picture.

## [0.43.0] - 2026-12-08

### Added

- The browser tab shows a full moon in the colors of your theme and season, with a dot while mentions or private messages are unread, under the same setting as the count in the tab title.
- Settings, About credits the moon imagery to NASA, GSFC and Arizona State University.

### Changed

- The moon is drawn from a photograph of the near side: its seas, bright craters, Tycho's rays and highlands, in the colors of the theme.
- The sign-in screen takes the sky of the app: two lights, stars at the top, and a full moon rising behind the form, which sits on a frosted sheet.
- Loading placeholders shimmer in one sweep across the window instead of each at its own pace.

### Fixed

- Lists no longer jump when they finish loading: their placeholders take the size of the rows they stand for, section labels included.
- Every row of the friends list has the same height: a friend without a conversation reads No messages yet, and a member without age or location keeps the empty line.
- A profile card no longer grows when the age and location arrive.

## [0.42.0] - 2026-12-04

### Changed

- The interface is rebuilt on a graphite canvas: the navigation and the members are rails on it, and the conversation sits on one sheet between them.
- The sky is now light at the top of the window: two glows that follow the hour, one behind the moon and one above the members.
- Everything is more compact: rows, message avatars and buttons are 32px, headers are 48px, and the composer holds on one row, with its buttons under the text in a narrow column.
- Titles, names and the word Nightango are set in Geist. Section labels read Favorites, Staff, Online, without capitals.
- The current group, conversation and settings page are marked with a neutral highlight in place of moonlight.
- Secondary buttons are outlined. Menus, toasts and the message toolbar are frosted, and a dialog blurs the page behind it.
- Seasonal decorations and the New Year fireworks are redrawn for this layout: they stay behind the navigation, and the sky pulses with the fireworks.
- Costumes show on avatars from 32px up: messages, conversation rows and profiles. The member list no longer shows them.
- Halloween and Christmas tint the interface more lightly.
- In the profile beside a private conversation, a Premium background shows as a rounded card.
- Search or jump to (Ctrl K) shows the icon of each group and the picture of each person, with their presence.
- Search or jump to lists your friends under Friends, and under People the open conversations with anyone else.

### Removed

- The Instrument Serif font, which makes the script about 23 KB lighter.

## [0.41.0] - 2026-12-04

### Added

- Six more seasonal costumes on avatars, five per season: a pumpkin lid at Halloween, a fur hat, a heap of snow and a frost crown in winter, a gift bow and a string of lights at Christmas.

### Changed

- With more costumes to draw from, one member in six stays without a costume in a season, and most members change costume.

## [0.40.1] - 2026-12-03

### Fixed

- When a member sends several messages in a row with a Premium message background, its image spans the messages instead of repeating in each one.

## [0.40.0] - 2026-12-03

### Changed

- Chatango emoticons are drawn by Nightango, in its own style, in place of your system's emoji: in messages, in the quote of a reply, in Chats and in the emoticon picker. Copying a message gives the shortcut back.
- A shortcut typed in a group, :) or ;) for example, shows as its emoticon when it stands alone between two spaces. A Premium emoticon shows only on a message sent with Premium, as in BetterChatango.
- The striped emoticon shows with its colors, in messages and in the picker.

## [0.39.1] - 2026-12-03

### Changed

- The seasonal costumes on avatars are redrawn with light, shade and more detail: a buckled witch hat, cat ears, ridged horns and a bat at Halloween, a patterned beanie and earmuffs in winter, a Santa hat, antlers with holly and an elf hat at Christmas.

## [0.39.0] - 2026-11-26

### Changed

- Tapping an image sent in a chat shows it full screen instead of opening its link. Open original, under the image, opens the link.
- A full screen profile photo also has Open original under it.

## [0.38.3] - 2026-11-17

### Fixed

- On a member's profile with a Premium background, a secondary button under the pointer takes a shade of that background.
- A channel message that mentions you keeps its channel color, and a mention has the same rounded band as other messages.
- Neighbour messages with the same background, from a member, a channel or a mention, join into one block.

## [0.38.2] - 2026-11-17

### Added

- Moonlight, a pale cream, joins the accent colors in Settings, Appearance.

### Changed

- Until you pick an accent color, it follows the theme: Moonlight in the dark theme, Ember in the light theme. If you used Nightango before, your accent stays as it was.

## [0.38.1] - 2026-11-17

### Fixed

- In Private messages, the line under the headers no longer breaks between the list and the open conversation.

## [0.38.0] - 2026-11-17

### Added

- Group options has Your badge for staff: show your Moderator, Administrator or Owner badge on your own messages, or none, when the group lets its moderators choose.
- On a wide window the member column opens on the full description of the group, and the shortened description in the header opens it.

### Changed

- Panels, menus and dialogs no longer have an outline: a soft light on their upper edge and a deeper shadow set them apart from the sky.
- The group, conversation or page you're on is lit in moonlight instead of blue.
- Banners, the message box, settings sections and cards are plain surfaces without a border, and corners are a little rounder.
- Buttons such as Join, Add and Save note are filled instead of outlined.
- In a private conversation the profile is a panel of its own, like the member list of a group.
- Settings, Mentions and Discover are centered in their panel, and Discover keeps a single title.
- Text is set on fewer sizes: menus, captions and times line up.
- Unread counts no longer glow. The glow stays on the send button and the main buttons.
- Text fields have a more visible lower edge.
- On a touch screen, rows, menu entries and buttons are taller and easier to tap.
- The All and Unread filter of Chats looks like the spaces bar, and a chosen theme or accent color has the same white or dark ring.
- The message under the pointer is a rounded band.
- Group cards in Discover are wider, so long names are no longer cut.
- The column opened from Friends or Meet people carries that name.
- The profile preview in Settings looks like the profile other people open.
- A send button with nothing to send looks switched off instead of dimmed.
- Group, Discover and Mentions headers sit on the surface of their panel, like the headers of Private messages.

### Fixed

- A badge next to a name follows the member's latest message: a moderator who hides their badge no longer keeps it.
- The Meet people tab no longer sticks out of its control in Private messages.
- Message and Add friend stay in view in a profile, even in a short window.
- The presence dot no longer covers a large profile picture.

## [0.37.0] - 2026-11-16

### Added

- Christmas decorations from December 18 to 26: a string of lights and a fir branch in the sky band, a star beside the moon, and avatars in a Santa hat, antlers or an elf hat. Snow falls under the northern sky only.

### Changed

- The sky follows the time of day: first light before sunrise and dusk in the evening in the dark theme, full daylight and golden hour in the light theme.
- The stars of the sky band slowly turn around the pole star, or around the Southern Cross under the southern sky.
- Calm sky also keeps the sky the same at every hour and stops the stars.

## [0.36.0] - 2026-11-14

### Added

- Privacy has a Chatango account section: hide your idle time, allow anonymous messages, email messages you get while offline.

### Changed

- A lost connection no longer blocks Nightango: you can still read your groups and private messages. A banner above the message box, or at the top of the page, counts down to the next automatic try and says which try it is, then says Reconnected and folds away.
- After a dropped connection, the first automatic try starts right away instead of after 3 seconds, and Reconnect now starts the next one without waiting.
- Being offline, logged in somewhere else or on an expired session still shows a dialog, now centered with its icon, and notifications dim behind it. Offline, it says Nightango is waiting for your connection, and Reload is no longer the highlighted button: reloading without a network loses the page.
- Notifications show what they are at a glance: a check for something done, an info icon for a notice, an alert icon for a failure.
- A notification stays longer when its text is long, and at least 8 seconds for a failure. It waits while you point at it, while it holds the focus and while the tab is in the background.
- A notification fades out and the ones below it move up, instead of jumping. The same notification shown twice no longer stacks.
- A button and the field next to it share one text size and one height, everywhere: joining a group, searching, banning, inviting.
- Lists to pick from show a Nightango arrow in place of the browser's, at the height of the other fields.
- The buttons of the message box and of the bio toolbar are a little larger, all at one size.
- Small text comes in fewer sizes: badges, unread counts, times and keyboard hints are slightly larger.
- The name at the top of a conversation is a touch smaller and the title of the login screen a touch larger.
- In Chats and Friends, the star of a favorite is gold and sits at the end of the name line, no longer right after the name.
- Messages about something that failed say it in plain words, with what to do next: "Couldn't save the announcement.", "The ban didn't go through."
- Technical wording leaves messages and settings: no more status codes or file names in a message, and the first screen says "Starting BetterChatango…".
- Settings talk to you as "you": "Join groups you own", "Block external media until you click", "Show your username in the tab title".
- Other people are "people", not "users": "Messages from people you ignore", "Hide people you block in groups too".
- Nightango says "log in" everywhere, where some screens said "sign in".
- Meet people spells out Male and Female in its gender filter, and slow mode hints spell out seconds.
- Three alert rows, the Online now filter, the Edit banned words permission and Name colors lose a second line that only repeated their label.

### Fixed

- A group message or an edit that could not be sent stays in the message box.
- Saving your profile no longer risks emptying your full profile when Chatango refuses to give it.
- Messages from a member named constructor show, and a mention of that name opens their profile.
- Opening a group while it reconnects no longer risks a second connection, which showed its messages twice.
- A group that failed to connect when you logged in says so and offers Try again.
- BetterChatango's prompt to register a group no longer shows in Nightango.
- Coming back to the tab marks the conversation you are looking at as read.
- A message you post from another device no longer shows as unread, or as a mention of yourself.
- The @name suggestions no longer break the page when a suggested member leaves while the list is open.
- The floating window keeps receiving messages while Settings are open.
- In a browser that cannot save private messages, sending one no longer says it failed.
- An edited private message no longer shows twice after loading older messages.
- A voice recording no longer starts after you left the conversation, or twice.
- After you click Reconnect three times, Nightango no longer says it gave up while it is still trying.
- The desktop alerts banner no longer says your browser blocks alerts before it was ever asked.

### Security

- A message made of unfinished image tags can no longer freeze the page.
- The diagnostic journal no longer keeps the text of a linked accounts lookup made from BetterChatango's own screen.

## [0.35.0] - 2026-11-13

### Added

- Favorite people: Add to favorites, on a profile, a Chats or Friends row, the conversation options or a right click in the sidebar. They show in Favorites with their presence and unread count, and come first in Chats. The list stays in this browser.
- On a phone, the button that opens the navigation shows how many conversations and mentions are waiting.

### Changed

- The conversation options and the profile menus come in groups. View profile leaves the conversation options: the profile button sits right next to them.
- Avatars and group icons without a picture take eight clearer colors, so two neighbors in a list rarely look alike.
- The Owner badge and the Nightango developer and Premium badges are lit by the moon, and so is the shield of the Mod and Admin badges. Ember stays for what asks for your attention.
- The night sky turns indigo at the top, with an afterglow at its foot.

## [0.34.1] - 2026-11-13

### Fixed

- Usernames show with the capitals their owner signed in with, in messages, member lists, private messages, profiles, dialogs and notifications. A name stays in lowercase until a message or a presence in a group carries its capitals.
- Mentioning or quoting a member writes their name with those capitals.

## [0.34.0] - 2026-11-10

### Added

- Group color… in a group's menu gives the group its own color, in its view and next to its name in the sidebar. Only you see it.
- Media and links, in a group's or a conversation's menu, lists the images, videos, posts and links shared in the loaded messages. A click goes to the message.
- A GIF tab in the emoticon picker: paste a GIF link, pick from GIFs seen in your chats or from your media. GIFs play only while you hover them.
- A private note and label on a member's profile. The label shows next to their name in the member list. Only you see them, and Privacy deletes them all.
- Voice messages: the plus button of the message box records up to a minute, lets you listen, then attaches it like a file.
- Open side by side, from a right click in the sidebar or a Chats row, shows a second conversation next to the first on a wide screen. Shift Enter in Search or jump to does the same.
- Pop out, in a group's or a conversation's menu, opens it in a small window that stays on top of your other windows.
- Spaces gather some groups and private messages under a name. The bar under Search or jump to switches between them and shows their unread conversations.

### Changed

- The paperclip of the message box is now a plus button with Attach a file and Record a voice message.
- The update check looks for new versions on GitHub and on GitLab.
- About Nightango links the source code on GitHub and on GitLab.

## [0.33.2] - 2026-11-05

### Fixed

- On a phone, the Alerts table in Settings, Notifications fits the screen: each event shows its checkboxes below it, no more sideways scrolling.

## [0.33.1] - 2026-11-04

### Fixed

- Group roles you have already seen stay after a reload: moderators and admins show their badge before they speak again.

## [0.33.0] - 2026-11-04

### Added

- After a reload, messages that came in while you were away count as unread, and the New messages line marks where you left off.
- Mark as unread on a conversation in Chats and in the conversation menu.
- Up in an empty message box edits your last message.
- Paste a screenshot or drop a file on the message box to attach it.
- Conversations with an unsent draft show Draft in the sidebar and in Chats.
- Recently used emoticons at the top of the emoticon picker.
- Desktop alerts name the sender, open their conversation on click, and replace each other per conversation.
- The message box shows slow mode, a message refused as too fast, and a temporary posting ban. A refused message comes back in the box.
- The Premium page shows when your Premium ends, and a reminder comes three days before.
- Load older at the end of a group's audit log.
- Winter and Valentine's Day seasons, and fireworks at midnight on New Year's Eve.

### Changed

- The channel you pick in a group stays picked for that group.
- A member's new picture and profile show without a reload.

## [0.32.3] - 2026-11-03

### Fixed

- On a computer, the profile panel shows the member's background on the whole card, as on a phone.
- Group moderators and admins show their role to members who are not staff, once they have a message with a visible badge.

## [0.32.2] - 2026-11-01

### Changed

- Settings descriptions are shorter and say only what each setting does.

## [0.32.1] - 2026-11-01

### Fixed

- On a touch screen, Enter adds a line in the message box, and Send sends.
- The message style menu lists fonts under their Chatango names: Comic, Handwriting, Times, Typewriter.

## [0.32.0] - 2026-10-31

### Added

- When Nightango runs into an error, a recovery screen replaces the blank page, with Reload and Show BetterChatango.
- Links in a full profile are listed below it and open through the link warning.

### Changed

- Long announcements fold to three lines, with Show more to read the rest.
- The private messages list and the members column show 100 rows at first, then more as you scroll.
- Busy groups and long history pages update faster.
- The diagnostic log is kept per account, and its banner says that issues on GitHub are public.
- Menus give focus back to their button, toasts pause while you hover or focus them, and the page behind a dialog is out of reach.
- Releases come with SHA256SUMS for both userscripts.

### Fixed

- A message sent while the connection is closed fails visibly instead of looking sent.
- A connection attempt that hangs times out, and Leave cancels it.
- A PM you send is filed in its own conversation.
- PM unread counts survive a storage failure and imports with mixed-case names.
- Long PM histories and conversation lists stay bounded.
- The New messages button works in full groups.
- Early messages from Chatango and settings saved by an older version no longer stop Nightango.
- Member profile styles are read more strictly.
- Visitors, TikTok and X ignore replies of an unexpected shape.
- Long group names on Discover no longer run under the Open button.
- Long links in announcements, bios and group descriptions wrap instead of running out of their box.
- A long location wraps on profile cards.
- Right-to-left text reads in its own direction in messages, bios, PM previews and Mentions, with names, links and quotes kept whole.
- Counts agree with their noun: "1 guest", "1 member".
- Times older than a month show in months and years: "4 y ago" instead of "1460 d ago".
- A group header without a topic no longer shows a stray separator.
- A group with no messages says so.
- The Meet people search field says what it searches: "Username".
- Mention badges stop at @99+.
- Large numbers have thousands separators: "1,284 new".
- Sidebar items keep their height when the list is long.

### Security

- Nightango refuses any request outside its published list of HTTP calls.

## [0.31.1] - 2026-10-31

### Fixed

- Close, Dismiss and Remove buttons show a cross again instead of the X logo.

## [0.31.0] - 2026-10-31

### Added

- X posts show as a card laid out like on X: author, text, first photo or video, time.
- Links from fxtwitter, vxtwitter, fixupx and fixvx show the same card.
- Embed X posts can be turned off in Settings, Safety.

## [0.30.2] - 2026-10-31

### Added

- TikTok videos show their thumbnail when external media aren't blocked or TikTok is a trusted site.

## [0.30.0] - 2026-10-31

### Added

- Halloween decorations from October 24 to November 2, visible only to you.
- Seasonal decorations can be turned off in Settings, Appearance.

## [0.29.0] - 2026-10-31

### Added

- TikTok links show a Play video button that opens TikTok's player.
- Nightango asks for access to tiktok.com, used only to read TikTok links in your chats.

## [0.28.0] - 2026-10-30

### Added

- Edit your own private messages and quote any private message.
- Replies and edits show a reminder that only Nightango and BetterChatango users see them as such.

### Fixed

- The tab title keeps your unread count. BetterChatango's own tab title alerts are turned off for this.
- A mention shows one desktop notification instead of two.
- Some mini profiles showed up blank.

## [0.27.1] - 2026-10-29

### Fixed

- Uploaded images show at full size, and starring one saves the full size image.

## [0.27.0] - 2026-10-29

### Added

- Each conversation keeps your unsent text until you reload.
- Same text size for everyone, on by default: messages use your text size.

### Fixed

- Badges on a Premium background use the Premium text color.

## [0.26.0] - 2026-10-29

### Added

- Typing @ in a group opens a list of members to mention. It replaces Tab completion.

### Changed

- Developer and Premium badges are icons, with their name on hover.

## [0.25.0] - 2026-10-28

### Changed

- A picked file waits above the message field and is sent with your text when you press Send.
- A link no longer repeats in the text when its media is shown.
- Menus, dialogs and hover states fade in.
- Rounded corners are consistent, and the dialog veil is lighter in the dawn theme.

### Fixed

- On narrow screens, keyboard focus no longer gets lost in the closed navigation drawer.

## [0.24.0] - 2026-10-28

### Added

- The BetterChatango sign-in screen uses Nightango's look.
- About Nightango links to the source code and issue tracker.

### Changed

- A single banner shows the reconnection state, with Try again and Reload if it fails.
- Gender shows as M or F.

### Fixed

- The Meet people age range can no longer be empty.
- Groups show their initial instead of Chatango's "?" picture.
- Tapping a sign-in field no longer zooms the page on iPhone and iPad.

## [0.23.0] - 2026-10-27

### Added

- Reply to private messages, except those sent from the official Chatango client.

## [0.22.2] - 2026-10-27

### Fixed

- Non-friends no longer stay shown as online after they left.
- The open private conversation keeps showing presence after a reconnection.

## [0.22.1] - 2026-10-27

### Fixed

- Profile pictures no longer flicker.

## [0.22.0] - 2026-10-27

### Added

- A notice at sign-in when a newer version is out.
- Who is this is available from more menus and the profile panel.

### Changed

- Red, blue and staff channel messages are highlighted in their channel color.

### Fixed

- Idle shows as a crescent moon in the status menu.
- Comic Sans MS no longer turns into handwriting on iPhone and iPad.

## [0.21.0] - 2026-10-26

### Added

- A Nightango developer badge.

### Changed

- The userscript file is now `nightango.min.user.js`.
- Group settings show the title and description as text.
- Clearer descriptions for Reduce motion and some staff permissions.

### Removed

- The Highlight new features switch, which did nothing.

## [0.20.2] - 2026-10-26

### Fixed

- Text alignment shows in BetterChatango too.
- Text sizes are in pixels, as BetterChatango and Chatango read them.
- Mini profile paragraphs are spaced as in BetterChatango.

### Removed

- The strikethrough button, which BetterChatango doesn't show.

## [0.20.1] - 2026-10-25

### Fixed

- Visitors works with the Userscripts app on iPhone and iPad.
- Going back before signing in no longer logs an error.
- A dropped connection shows a single banner, without a duplicate Reconnect button.

## [0.20.0] - 2026-10-25

### Added

- A formatting toolbar for your bio and full profile, with keyboard shortcuts and undo.
- Formatting on the same text uses fewer characters.

## [0.19.0] - 2026-10-25

### Added

- Choose between tonight's moon and a fixed phase.

### Changed

- The logo is the moon alone.
- The moon takes sunrise colors in the light theme and looks like the real moon in the dark theme.

## [0.18.0] - 2026-10-25

### Added

- A night sky theme.
- The moon by the Nightango name shows tonight's phase. Day dividers show each night's moon.
- Calm sky and Southern hemisphere settings.

### Changed

- Torch Skin is now called Nightango, still a skin for BetterChatango.
- The tab title and notifications say Nightango.
- Presence shows as a moon phase.
- Titles use the Instrument Serif typeface.
- The light theme becomes dawn.
- New look for unread markers, main buttons and mentions.
- Group headers no longer show # before the name.
- On phones, the members button only shows the count.

### Removed

- The restyled BetterChatango sign-in screen.

## [0.17.0] - 2026-10-25

### Added

- Upload a new profile picture and adjust its crop.
- Premium members can set their mini profile colors and background image.

### Fixed

- The profile preview shows Premium backgrounds.
- Profile no longer shows an error in the hosted prototype.

## [0.16.1] - 2026-10-25

### Changed

- Editing a private message no longer plays the mention sound.

## [0.16.0] - 2026-10-24

### Added

- A banner when this browser can't save private messages.

### Changed

- Private message unread counts come from BetterChatango's history and survive a reload.
- Message requests are gone from the hosted prototype.

## [0.15.4] - 2026-10-24

### Changed

- Premium backgrounds from trusted sites load without a click.

## [0.15.3] - 2026-10-24

### Changed

- Admins are described as in Chatango.
- Group staff in the hosted prototype work as on Chatango.

## [0.15.2] - 2026-10-24

### Changed

- Groups and private conversations scroll the same way.

## [0.15.1] - 2026-10-24

### Added

- Automatic reconnection, up to three times.
- A Reconnect button when private messages disconnect.

### Changed

- Closed connections reconnect when you come back to the page.

## [0.15.0] - 2026-10-24

### Added

- A banner when vissle reports your private messages are restricted.

## [0.14.2] - 2026-10-24

### Added

- A diagnostics log of connection events, kept in this browser.

## [0.14.1] - 2026-10-24

### Fixed

- Media linked over http show again.

## [0.14.0] - 2026-10-24

### Added

- What's new lists the changes in each version.

### Changed

- Who is this shows linked accounts as cards.
- The friends list is split into Online and Offline.

## [0.13.0] - 2026-10-24

### Fixed

- Conversations stay at the bottom while content loads.
- Reading position holds in all browsers.
- Profile dialogs open at the top.

## [0.12.0] - 2026-10-23

### Added

- Edit and quote group messages, and jump to the message a reply answers.
- Mention a member by clicking their name or with Tab.
- Recent mentions from all groups in one list.
- Chatango emoticons and an emoticon picker.
- Embedded video, audio and YouTube links.
- File sending and the media library.
- A character counter.
- Optional Markdown formatting.
- Premium message backgrounds.
- Hide guests, announcements, channels or a member's style.
- Role and channel in compact mode.
- Named guests in the member list.
- Owned and recently visited groups in the list.
- Profile links, avatars and names open profiles.
- Older private messages, search, export, import and removal.
- A private message actions menu.
- The Density setting applies to private messages.
- Private message restriction status and non-friend presence.
- More places to open a profile.
- Confirmation before removing a friend.
- Full profile editing and the vissle tracker option.
- Who is this shows linked accounts.
- A paged, searchable ban list.
- IP addresses for staff allowed to see them.
- Trusted sites for links and media.
- BetterChatango sound settings.

### Changed

- Unread counts are consistent and only on navigation items.
- Actions, loading and empty states are consistent everywhere.

### Removed

- The Requests tab, the Language page and an ineffective Privacy banner.

### Fixed

- Private message unread counts survive a reload.
- Editing a private message replaces the original.
- Received messages keep their formatting.
- Typed commands run.
- Deleting a group message asks for confirmation.
- Sounds for private messages outside the open conversation.
- The member list follows sign-ins and sign-outs.
- Ignore list and muted groups follow BetterChatango.
- Announcements keep their formatting when saved.
- A server error no longer shows as an empty full profile.
- Friend actions report whether they worked.
- Notify when online is only offered for friends.
- Ctrl+K no longer lists closed conversations.
- The Groups section hides when all joined groups are favorites.
- Jumping to a message no longer loads every older page.

## [0.11.0] - 2026-10-23

### Added

- Chat and friend rows show idle time or last seen.

### Changed

- Idle starts after three minutes without activity.

## [0.10.0] - 2026-10-22

### Added

- Older group messages.
- Favorites follow BetterChatango.
- BetterChatango startup settings.
- Full profiles show the member's colors and background.
- Media in announcements.
- Members' font sizes.
- Swipe actions and pull to refresh on touch screens.
- Fonts built in, with no call to Google Fonts.

### Changed

- BetterChatango errors show as notifications.
- Joins, leaves and presence no longer show in the conversation.
- Fewer notifications.
- Private message notifications preview up to three lines.

### Removed

- The private messages startup switch, which did nothing.

### Fixed

- History loading after a failure and at the history limit.
- Scroll position when older messages load.
- Channel, description and members on mobile.
- Friend add errors are reported.
- Unsaved favorites are reported.
- Notify when online stays in sync with BetterChatango.
- Escape only closes the top dialog.
- Your style applies even with a late clock.
- A member's newest style wins.
- Sent private message media show once sent.
- Profile backgrounds repeat as set.

## [0.8.1] - 2026-10-22

### Added

- A new interface on top of BetterChatango, with themes, accent color and compact density.
- Sign-in stays on BetterChatango's screen. Nightango never sees your password.
- Groups, moderation and group settings.
- Private messages and friends.
- Your own message style, kept in this browser.
- Meet people, profiles, visitors and group creation.
- Media wait for a click when your settings ask for it.
