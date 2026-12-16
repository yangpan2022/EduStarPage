# Publishing a bilingual guide

1. Choose a unique lowercase slug with hyphens. Reserve the suffix `-zh` for Chinese.
2. Add `content/articles/<slug>.md` and `content/articles/<slug>-zh.md`. Start with the answer. The template adds the title, byline and contact links. Use level-two headings for sections and link numerical claims to primary sources. Only commit trusted Markdown because embedded HTML is rendered.
3. Add one entry at the top of `src/lib/articles.ts`. Set the fact-check date, cover image path and both titles and descriptions. The listing, pages, language links and sitemap use this entry.
4. Run `npm run lint` and `npm run preview`. Review both languages under `/articles/` and check the mobile layout. Confirm dates and links again before publishing.
5. After editorial approval, merge to main to trigger the existing Hostinger deployment. To update a guide, edit both files, retain the slug and update the fact-check date after reviewing sources.

For the 2027 SAT guide, revisit College Board when August–December dates are confirmed. Convert each 23:59 America/New_York registration cutoff to Asia/Singapore using the date-specific offset. Use the student release column for score dates and recalculate the diagram if dates change.
