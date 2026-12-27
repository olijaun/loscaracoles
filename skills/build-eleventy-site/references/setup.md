# Eleventy, Pages CMS, and GitHub Pages setup

## Repository and local preview

- Keep Eleventy configuration and the Node package files at the repository root. Put page templates in `src/`, shared layouts in `src/_includes/`, and common data in `src/_data/`. Configure Eleventy to write the static build to `_site/` and ignore that output in Git.
- Use Liquid layouts for the page shell and reusable page components. Store pages and collection entries as Markdown with YAML front matter. Use JSON or JavaScript data for site settings, contact information, navigation, or shared copy when that fits the editing workflow.
- Copy site assets such as CSS, scripts, fonts, and branding into the build with Eleventy passthrough rules. Use a separate CMS-managed directory for uploads, for example `src/media/` published as `/media/`. Keep visual design choices in the shared stylesheet and use brand-owned images and licensed fonts.
- Declare the supported Node version and use it in CI and local previews. Los Caracoles uses `npm ci`, `npm start` for Eleventy's watch server, and `npm run build` for a one-off build.

## Content and Pages CMS

Use one Pages CMS file entry for editable singleton pages and a collection for recurring entries. For example, a beer catalogue can use `src/beers/` with one Markdown file per beer. Let the file slug determine the public detail URL. Define short fields for names and labels, rich-text Markdown fields for prose, and image fields for label art. In a bilingual site, keep facts such as ABV and the image path shared and give both languages the same editor for their prose.

The following is a starting point for the repository's root `.pages.yml`. Add fields only when the template uses them.

```yaml
media:
  input: src/media
  output: /media

content:
  - name: beers
    label: Beers
    type: collection
    path: src/beers
    format: yaml-frontmatter
    filename: "{primary}.md"
    view:
      primary: title
      fields: [title, style]
    fields:
      - name: title
        label: Beer name
        type: string
        required: true
      - name: style
        label: Style
        type: string
      - name: image
        label: Label image
        type: image
      - name: imageAlt
        label: Image alt text
        type: string
      - name: body
        label: Tasting notes
        type: rich-text
        options:
          format: markdown
```

Check the schema of the deployed CMS version. A successful YAML parse or Eleventy build does not verify compatibility with the hosted editor. Create and edit a representative entry through Pages CMS. Check that the saved Markdown, media preview, filenames, and generated page all agree. Keep the CMS upload path and Eleventy passthrough mapping aligned.

## Build and deploy

Use GitHub Pages when the project fits its hosting policies and can be delivered as static files. Check the current hosting terms if the site is intended to sell goods, take orders, or handle payments. Keep Eleventy and Pages CMS as the content stack if a different static host is needed.

For GitHub Pages, select GitHub Actions as the publishing source in repository settings. Create a workflow that installs the lockfile dependencies, runs the available checks, builds the site, uploads `_site/` as the Pages artifact, then deploys it in a separate job with the necessary Pages and OIDC permissions. Run on the publishing branch and provide a manual trigger. A CMS save can commit the file and trigger the same workflow. Add a schedule only if content needs refreshing without commits.

Pass the Pages origin and base path into the build. Use the base path for internal links and asset references and the public origin for canonical URLs and sitemaps. Verify a preview under a subpath such as `/brand/` and at the root. Check an image uploaded via the CMS and a detail URL in both cases.

If replacing an existing site, preserve public URLs or provide redirects. Test the Pages URL before changing DNS. When email remains at the previous provider, preserve its MX and related records. Keep fonts and images local where practical. Use direct links or click-to-load third-party embeds where they fit, and verify what loads before visitors interact.
