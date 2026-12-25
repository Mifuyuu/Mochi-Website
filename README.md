# Mochi website

The public pages of Mochi, a calm desktop app for Gmail: what it does, its [privacy policy](public/privacy/index.html) and its [terms of use](public/terms/index.html).

The pages in `public/` are plain HTML, CSS and JavaScript, without a build. `theme.js` and `sweep.css` change the theme, `mochi.js` draws the mochi, and `page.js` runs the tour, the keyboard and the form. `npx vercel dev` serves them. `demo/` is the interface of Mochi itself with made-up mail, built with `npm run demo` in the repository of the app; `page.js` puts it in the place of the first picture where there is room and a mouse.

`api/request.js` adds an address to the list of those who ask for access, or takes it off. The list is kept in a private Vercel Blob store. `npm test` checks what the form refuses, and `npm run requests` prints the list for those who may see it. Vercel's firewall lets each internet address change it 5 times a minute.

Every page loads Vercel Web Analytics and Speed Insights from `/_vercel/`, which is there only on Vercel. The privacy policy says what they collect.

To ask something about Mochi, [open an issue](https://github.com/Mifuyuu/Mochi-Website/issues). Everyone can read it, so leave out anything private.

Copyright (c) 2026 Mifuyuu. All rights reserved.
