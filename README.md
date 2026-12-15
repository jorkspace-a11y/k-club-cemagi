# K Club Cemagi
[Live site](https://jorkspace-a11y.github.io/k-club-cemagi/)

The House canvas maps 700vh to 534 positions. JPEGs are interpolated from frames 406 through 670 of the original Cemagi teaser. The first downloads cover the entire shot. Subsequent downloads fill the intervals.

Each file in docs/assets/house-tour holds a sequence of JPEGs prefixed with their byte length as a 32-bit little-endian unsigned integer. Pack n contains frames n, n+16, n+32 and so on.

Run npm ci, npm run build and npm run preview. Preserve docs/assets and the villas.html redirect. GitHub Pages publishes main /docs.
