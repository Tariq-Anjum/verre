# verre on a television (Android TV / Fire TV)

First used in Foyer 1.1, refined up to LiQuiD 1.7 (`liquid/`, `Glass.java`, 2026-12-11). Adds to DESIGN-RULES.md; its rules still apply. Sizes are dp on a 960x540 screen.

## Glass without live blur
Android below 12 has no system blur, and open-source "liquid glass" libraries checked 2026-12-10 need Android 13 for the effect.
A TV home screen has a still picture behind it, so blur it once:
1. Shrink the picture to 240x135, box blur 3 times (spread 5), raise colour by 1.6. Keep this small copy.
2. Each pane draws its own part of that copy (bitmap shader), so an idle screen draws 0 frames.
3. Rim: the sharp picture, zoomed 1.12 about the pane, as 9 and 4 thick strokes at 31% and 47%. This gives the bent-edge look.
4. Ink #0B1020. Work the amount out from the brightest blurred spot, so near-white text keeps 4.5:1; at least 30%. Panes with pictures only: 22 points less. Sheets with text: 16 points more.
5. Sheen: white 18% to 5% to 8%, top to bottom. Edge: 1 thick, white 70% top left to 50% bottom right, faint between.
6. At most 3 panes. Never on rows that scroll: soften the whole background instead.
7. Free memory: drop the sharp picture when Android asks; keep the small soft copy and show it until the sharp one is back.

## Looks (let the user choose; one setting, five values)
- **Auto**: frosted over a still picture, clear over a moving one. A blurred still stands out against live video.
- **Frosted**: the recipe above. **Clear**: no ink and no shadow on tiles, only the sheen and a bright edge. Panes with
  text (menus, sheets) still need ink of at least 58% (#0B1020), or white text drops below 4.5:1 over a white picture
  or video frame; LiQuiD uses 60%. **Black**: solid black with a faint edge, for OLED screens.
- **Wallpaper colour**: the picture's main colour (hue averaged, weighted by saturation x value), darkened until
  white text passes 4.5:1, saturation at most 65%.
- Focus border: thin glow, colour white, the app's colour, or the wallpaper colour. Same thickness in every look.

## Pictures and video behind the screen
- Changing 4K wallpapers or a silent looping video. Video plays only while Home shows, and a still frame covers it until
  its first frame is on screen, so there is never a black flash.
- Children: draw the scenes in the app (no internet search). Keep the busiest part in the middle band: clock top left,
  buttons top right, apps at the bottom.
- User photos: one photo at a time; remember each shown file at once, so one broken file cannot stop the slideshow.

## Icons on glass
- Glass tiles show a logo, not a filled square. Order: icon pack picture, then a logo cut from the app's banner (take out
  the plain background, turn dark grey lettering white), then the app's own icon. Give up on the cut when the
  background is not plain, or when it would leave a white block.
- The user can change any icon (search the pack by name, or own picture).

## Remote and distance
- Focus: lift to 1.1 plus a 3 thick white ring plus the name. On menu rows and round buttons: white fill, dark text. Never colour alone.
- Nothing needed within 48 of the left and right edge or 27 of the top and bottom.
- Text at least 14; menu rows 46 high, text 18. Cards 132x74, corner 14; pane corner = card corner + space between.
- Motion 140-180 ms, on a key press only.
- Every control reachable with arrows, OK and Back; a menu keeps the focus until it closes.

## Checks
All-white picture behind every pane; each Look over a still and over video; idle frame count; D-pad walk over every
control; view from 3 m. Fire TV screenshots miss the video layer: judge video with a phone photo.
