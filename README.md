# Los Caracoles

The public club website is built with Eleventy. Each event lives in a Markdown
file under `src/events/`. Its front matter supplies the listing and detail page.

## Local preview

With Node.js 22 or later, run `npm ci` and `npm start`. Eleventy prints
the local preview URL and regenerates `_site/` as you edit. Run `npm test`
to check the event rules. Use `npm run build` for a one-off build.

## Where to make changes

| Change | File |
| --- | --- |
| Homepage copy or number of upcoming cards | `src/index.liquid` |
| Event cards on the homepage, listing, and archive | `src/_includes/event-list.liquid` |
| Event details and map | `src/_includes/event.liquid` and `src/_includes/event-map.liquid` |
| Event validation, sorting, and date formatting | `lib/events.js` |
| Site-wide layout, navigation, and styling | `src/_includes/base.liquid` and `src/assets/style.css` |
| German and Spanish page copy | `src/_data/i18n.json` |
| Pages CMS fields and labels | `.pages.yml` |
| Deployment and daily refresh | `.github/workflows/pages.yml` |

Use the Markdown field names in `.pages.yml` when editing events by hand.
Store event covers and inline event photos in `src/media/events/`.
Keep existing event filenames to preserve their public links. When adding
or renaming a field, check the CMS form, the shared event card, and the detail template.

The Spanish site starts at `/es/` and uses the same layouts and event data.
In Pages CMS, use the Deutsch and Español fields within an event to edit its
translations. Both descriptions have a rich-text toolbar and are saved as
Markdown under `eventDescription.de` and `eventDescription.es`. Enter shared
details such as the date and ticket link once. A Spanish description publishes
a Spanish detail page while the event is upcoming. Otherwise, the Spanish
listing links to the German detail page. For archived events, use the same German
description field.

## GitHub Pages setup

1. Push this project root to the club's GitHub repository.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
3. Run **Publish Los Caracoles** from the Actions tab to publish the first version.
   Later commits to the default branch publish automatically. The workflow uses
   the Pages base path for assets and links, including on project URLs.
4. Preview on the GitHub Pages URL before connecting the club domain. Set the
   custom domain through GitHub's Pages settings when the site is ready to switch.

The same workflow also runs daily at 00:17 in Bern. Events stay in the
upcoming list through their last day. The next build moves them to the archive
and keeps their detail URLs. A browser-side date check hides past entries from
an older upcoming listing if the scheduled build runs late or stops. GitHub may
disable scheduled workflows in a public repository after 60 days without activity.
A manual workflow run can refresh the site and archive whenever needed.

## Veranstaltung erfassen

1. Open [Pages CMS](https://app.pagescms.org/) and connect the club's repository.
   The editor configuration is in `.pages.yml`. Use the default branch for
   direct publishing.
2. Invite editors in the CMS. Email invitations for editors without GitHub accounts
   depend on the Pages CMS hosting plan.
3. Select **Veranstaltungen**, create an entry, fill out the form and save. The save
   commits a Markdown file and triggers a site build.

Enter the event date and select **Gespeicherter Veranstaltungsort**, or enter a
venue and address manually. Add reusable locations under **Veranstaltungsorte**.
An event that references a saved venue uses its current address and map
coordinates. Keep the venue filename stable because it identifies the record.

Start time, end time, end date, image, and ticket
link are optional. Use 24-hour times such as `20:00`. For a multi-day event, fill
in the end date. Add alt text if the image conveys information.

For a map, enter the full Swiss street address or both coordinates. Explicit
coordinates take precedence. Address lookup runs during the build, with an
OpenStreetMap search link as a fallback. The embedded map loads on request.

The homepage newsletter form submits directly to Mailchimp. The statutes PDF still
points to the existing site. Transfer it before switching `loscaracoles.ch`
to this site.

## Typography

The site’s reading width, paragraph spacing, and heading hierarchy draw on
[Butterick’s Practical Typography](https://practicaltypography.com/).
