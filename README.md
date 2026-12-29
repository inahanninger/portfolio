# Ina Hanninger

A personal portfolio for [inahanninger.com](https://inahanninger.com). Astro turns the Markdown and templates into six static pages and a custom 404. GitHub Actions can build and publish the site on every push to `main`. No database, API keys or running server are needed on the host.

## Run it locally

1. Unzip the download. Open the **ina-portfolio** folder in your IDE. The root of the project contains this README and `package.json`.
2. Install [Node.js 24 LTS](https://nodejs.org/) (24.14 or later) and [Git](https://git-scm.com/downloads). If you have nvm, run `nvm install` and `nvm use` here.
3. In the IDE terminal run the following commands.

```sh
npm ci
npm run dev
```

Open the local address the terminal prints, normally [localhost:4321](http://localhost:4321/). Save a Markdown file and the browser will refresh. Press Ctrl+C to stop. If PowerShell restricts npm scripts on Windows, run the commands in Command Prompt or use `npm.cmd` in place of `npm`.

Before publishing, check the production build.

```sh
npm run build
npm test
npm run preview
```

The checks examine the generated files, including internal links, anchors, local images, fonts, book covers, canonical URLs and the sitemap. They do not log into external services or check the continued availability of external links. Use the preview URL printed by Astro. Opening the generated index directly as a file will miss site-relative assets.

## Edit in your IDE, Codex or Claude Code

| To change | Open |
| --- | --- |
| Homepage introduction, headline result, projects and bio | `src/content/home.md` |
| Company story, evidence and talks | `src/content/work/` |
| Paper, cooperative AI work, Oxford thesis and B1 report | `src/content/research/` |
| Articles and original URLs | `src/content/writing/` |
| Music, film and 3D prints | `src/content/art/` |
| Topics, books and other interests | `src/content/interests.md` |
| Menu, shared profile links and image sizes | `src/site.ts` |
| Typography, colours and responsive rules | `src/styles/site.css` |
| Header, footer and search/social metadata | `src/layouts/Page.astro` |
| Page structure | `src/pages/` and `src/components/` |
| Illustrations and jackets | `public/art/` and `public/books/` |

Each section folder has an `intro.md`. Each other file represents an entry. Duplicate a similar entry to add a project, give the new file a short unique name and set its numeric `order`. Use spaces for indentation in the YAML between the first two lines of three dashes. Quote titles that contain a colon. Write ordinary Markdown below the second line of dashes.

The filename becomes the section anchor. For example, `src/content/research/cardiac.md` becomes `research/#cardiac`. Update any references if you rename it. For a new link, put the complete HTTPS address in the `href` field, or use a local route like `art/#music`. The site adds the repository path when needed.

For another book, put a portrait cover in `public/books/`, duplicate a book entry in `src/content/interests.md`, then change the title, author, filename and URL. Both the cover shelf and text view use that list. Each bracketed group in `topics` is one row. Pairs alternate with trios on wide screens. Phones show the same groups as a single list. The other links point to Ina’s own essays, music, film and objects. Edit the `elsewhere` list to change them.

The three main colour variables are `--green`, `--clay` and `--lilac` (#AF94CF). The darker `--violet` is for readable links on hover. If the SoundCloud username changes, search the whole project for `edge-hog-198` and update the profile and track URLs. The site links to SoundCloud and YouTube directly and loads no third-party players.

A useful prompt for an editing assistant is “Add this essay to Writing using the existing Markdown format. Keep the layout. Build the site and run npm test.” Review `git diff` before pushing. Edit the source, since the next build replaces everything in `dist/`.

## Replace a report or refresh the standalone preview

The Research page links directly to the two PDFs in `public/reports/`, `heart-thesis.pdf` and `linear-regression.pdf` (the revised edition). To update one, replace the file and keep its filename. Both become accessible to visitors when you publish the site.

After `npm ci`, run `npm run standalone` to build, check and generate a fresh `Ina-Hanninger-Preview.html` in the project folder. Open it in a browser or share that file on its own. The illustrations, fonts, book covers and PDFs are embedded. External articles, GitHub and media links still require an internet connection. To update the deployed site, publish the changed PDF as described below. There is no need to commit the preview.

The Art page lives at `art/`. Bookmarks under `play/` continue to work, including links to individual projects.

## First deployment to GitHub Pages

The steps below assume a GitHub username of `inahanninger` and a repository named `portfolio`. Substitute your actual account or repository name if needed.

1. Create an [empty GitHub repository](https://github.com/new) called `portfolio`. Choose public for GitHub Free. Leave the options for a generated README, licence and gitignore empty. A public repo makes the source and history public, so keep personal documents and secrets outside the project.
2. In the folder that contains `package.json`, run the commands below. Sign in to GitHub when Git prompts you. Keep the hidden `.github` folder in the repository root.

```sh
git init -b main
git add .
git commit -m "Build personal portfolio"
git remote add origin https://github.com/inahanninger/portfolio.git
git push -u origin main
```

3. Under **Repository → Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. The workflow is already in `.github/workflows/pages.yml`.
4. Open **Actions → Publish portfolio to GitHub Pages**. If the first push ran before Pages was enabled, choose **Run workflow** on `main` after enabling it. A successful deployment shows the live URL, typically [inahanninger.github.io/portfolio/](https://inahanninger.github.io/portfolio/).
5. Check the homepage, the Research link and the Interests shelf at that address before changing DNS.

The workflow reads GitHub’s current Pages URL at build time. That supplies the correct base path both on a project site and on your custom domain. To reproduce a project build on macOS or Linux, use `PAGES_URL=https://inahanninger.github.io/portfolio/ npm run build`. In PowerShell set `$env:PAGES_URL="https://inahanninger.github.io/portfolio/"` before building and use `Remove-Item Env:PAGES_URL` afterwards. A normal local build assumes the custom domain.

## Connect inahanninger.com

1. In your personal GitHub **Settings → Pages**, add the domain for verification. Add the exact TXT name and value GitHub supplies at your DNS provider, then verify it on GitHub. Keep that TXT record.
2. In the repository’s **Settings → Pages**, save `inahanninger.com` under **Custom domain** before pointing traffic to GitHub. For this Actions workflow there is no need for a CNAME file in the repository.
3. Open your domain’s DNS settings. Check for existing parking, forwarding or hosting records at the apex and www. Replace conflicting web records only when ready to move the website. Preserve email, verification and other unrelated records. An apex may appear as @, a blank name, or the full domain depending on the provider.

| Type | Host | Points to |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | inahanninger.github.io |

Use the GitHub account hostname for www, without a protocol or the repository name. If you already use IPv6, see GitHub’s current AAAA records in the guide below. Avoid wildcard records.

4. Run the workflow once more after setting the domain so the generated URLs change. Wait for GitHub’s DNS check and TLS certificate, which can take up to 24 hours. Enable **Enforce HTTPS** when available.
5. Check [the apex domain](https://inahanninger.com/), [www](https://www.inahanninger.com/), [a deep link](https://inahanninger.com/research/#cardiac) and [the sitemap](https://inahanninger.com/sitemap.xml). If the site has no styles after a domain change, confirm the Pages address and start a new workflow run.

Official guidance covers [Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and [custom DNS records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Publish subsequent changes

```sh
npm run build
npm test
git status
git add src public
git diff --staged
git commit -m "Update portfolio"
git push
```

Stage any intentionally changed configuration files separately. GitHub Actions rebuilds the site and deploys only if the checks pass. For small copy changes, editing a Markdown file on GitHub and committing to main also triggers the workflow. To undo a published commit, use `git revert COMMIT_SHA` with its actual ID and push the resulting commit.

## Assets and editorial notes

Lora, DM Sans and DM Mono are served locally with their licence files in `public/fonts/`. Tabler icons are included under the licence in `public/tabler-license.txt`. The portfolio illustrations were created for this project. The geometric drawings illustrate the coaster project. A photograph of the physical set can replace them later.

Book jackets are credited to the respective publishers and designers. Publisher pages are linked from the shelf. Covers came from Penguin, Beacon Press, Yale University Press, Hachette and [Open Library for Sum](https://covers.openlibrary.org/b/isbn/9781847674272-L.jpg). They remain the property of their respective rights holders.

The cooperative learning project is labelled in progress. The journal DOI is the main paper link and PubMed is provided alongside it. The two Oxford PDFs are included as supplied. The private CV is excluded.
