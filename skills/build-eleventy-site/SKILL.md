---
name: build-eleventy-site
description: Build or migrate a content-managed static website with Eleventy, Pages CMS, and GitHub Pages. Use for brand, brochure, or catalogue sites that need editable content and a portable static build.
---

# Build an Eleventy site

Use Eleventy for rendering, Pages CMS for repository-backed content editing, and GitHub Actions to build and publish. Carry over the setup and editorial workflow from Los Caracoles. Model the target site's actual content and use its own branding.

1. **Build one working page first.** Establish a shared layout, navigation, typography, and asset conventions. Use the real brand material. Give each recurring content type one shared template and a stable URL.
2. **Give editors a form.** Keep predictable content in Markdown front matter or structured data. Configure Pages CMS fields, rich text, and the media library to match what Eleventy actually reads. Check that editing an entry produces the intended Git diff and updates the preview.
3. **Keep the build portable.** Use Eleventy's URL handling for internal links and assets, and verify both a root deployment and a repository subpath. Keep project-specific contact details, copy, and theme values in shared data or styles.
4. **Publish through GitHub Actions.** Pin the project's Node version, install from the lockfile, run the available checks, and publish the generated artifact. Decide hosting and DNS changes with the user before making them.

For a beer-brand site, start with the homepage and a beer catalogue if the brand has multiple beers. Use a shared beer detail template for fields such as name, style, ABV, tasting notes, and label image. Add pages such as About, Where to Buy, and Contact when they fit the project.

Read [the setup reference](references/setup.md) for repository structure, CMS configuration, and deployment checks.
