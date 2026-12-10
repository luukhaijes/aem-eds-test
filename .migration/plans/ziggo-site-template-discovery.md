# Site Discovery Plan: ziggo.nl

## Goal
Find every page on **https://www.ziggo.nl** and group the pages into page layouts (templates). For each layout, list the content blocks it uses, so we know how big the migration is before any pages are migrated.

## Current State
- No site catalog exists yet, so this is a fresh scoping run.
- The project is linked to the Edge Delivery site `luukhaijes/aem-eds-test`. The project type (DA, doc-based or XWalk) and the block library are not recorded yet. Scoping will work them out first.

## Approach
1. **Project setup**: Find the project type and block library so discovered blocks can be matched to existing library blocks.
2. **Find URLs**: Collect all URLs from ziggo.nl's sitemap(s) and robots.txt. If the sitemap is missing or incomplete, crawl the site instead. Skip URLs that aren't pages (PDFs, images, tracking links, duplicate query strings). Use the bot-protection fallback if the site blocks automated access.
3. **Analyze pages**: Load a representative sample of pages from each URL pattern (for example `/internet`, `/tv`, `/mobiel`, `/klantenservice/*`, `/acties/*` and article/support pages) and record their structure and sections.
4. **Group into layouts**: Put pages with similar structure into templates such as homepage, product/landing page, offer page, support article, overview/listing page and form/checkout-like pages.
5. **Catalog blocks**: Find the blocks and their variants across all templates. Screenshot each block group, describe it, and map it to a library block, a custom block, or default content.
6. **Scope report**: Write a summary of the templates, how many pages each has, the blocks and variants, and the complexity of each.

## Things to Watch For
- **Site size**: ziggo.nl probably has thousands of URLs, mostly support or customer-service articles. Page analysis will sample each URL pattern; it will not open every page.
- **Bot protection**: Ziggo may use a CDN or WAF that blocks scraping. If it does, the fallback fetcher is used automatically.
- **Dynamic content**: Product configurators, address/postcode checks and shop flows are likely app-like. They will be flagged as custom or integration blocks, not as standard content.
- **Language**: The content is Dutch. Any locale or English paths found will be reported separately.
- **Out of scope**: Logged-in areas (My Ziggo) and checkout flows will be noted but not cataloged.

## Deliverables
- The full list of discovered URLs
- A site catalog: templates → pages → blocks → variants
- Block screenshots and descriptions for each block group
- A migration scope report (downloadable from Planning once scoping finishes)

## Checklist
- [ ] Find and record the project type and block library
- [ ] Find all ziggo.nl URLs from sitemap(s) or a crawl, and remove non-pages and duplicates
- [ ] Group URLs by path pattern and pick representative pages to analyze
- [ ] Analyze the sampled pages (structure, sections, screenshots)
- [ ] Group pages into templates and assign every discovered URL to one
- [ ] Find and group blocks and variants across the templates
- [ ] Describe each block group and map it to a library block, a custom block or default content
- [ ] Write the catalog summary and scope report
- [ ] Present the results: templates, page counts, blocks, and items that need review (unknown blocks, app-like pages)

*Running this plan needs Execute mode. Once it's switched on, scoping starts with URL discovery for ziggo.nl.*
