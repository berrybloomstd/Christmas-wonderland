# Christmas Wonderland — Personalisation Stage 1

## Files
- `index.html` loads the profile selector before the main script.
- `config-loader.js` reads `?person=...` and loads the matching profile.
- `script.js` reads the selected profile; existing page interactions and music code are retained.
- `configs/alex.js` contains the current settings.
- `configs/_template.js` is the reusable blank template.

## URLs
- Default/Alex profile: `.../Christmas-wonderland/`
- Explicit Alex profile: `.../Christmas-wonderland/?person=alex`
- New profile: `.../Christmas-wonderland/?person=friend2`

## Add a recipient
1. Copy `configs/_template.js`.
2. Rename the copy, e.g. `friend2.js` (lowercase letters, numbers, hyphens only).
3. Edit the values in `quick` and `letter`.
4. Add that person's photos and music file under `assets/`, then use their exact relative paths.
5. Publish the new file and send the matching `?person=friend2` URL.

If a requested profile file is missing, the loader falls back to Alex's profile.

## Important
This is a static public website. Profile files and password values are publicly downloadable; the password gate is not secure access control. Do not put private or sensitive information in profiles.
