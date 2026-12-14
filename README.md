# Coverage review queue

**[Try the live demo](https://paulkim960.github.io/coverage-review-queue/)**

A small browser demo for checking a press digest before reporting media coverage. A newsletter link and a direct link might lead to the same article. A second outlet can also publish the same headline and still deserve a separate count.

Download the files and open `index.html` in a browser. No server, build step, dependencies or network connection required. All nine clips, outlet names and URLs are fictional.

## Try a review

| Pair | What to check | Suggested decision |
| --- | --- | --- |
| C01 / C02 | One link contains a newsletter tracking tag. Both links refer to week 3. | Merge. The total drops from nine to eight. |
| C03 / C04 | Two outlets share a headline. | Mark related. Both placements count. |
| C05 / C06 | The URL identifies morning and evening editions. | Keep separate. |
| C07 / C08 | The headline changed at the same address. | Decide whether an update warrants a new placement. |

Use **Pending** to work through the queue, **Reviewed** to undo a decision and **Export review log** to save the pair evidence and decisions as JSON. Refresh or reset to start over. The unmatched clip C09 counts toward the total without appearing in the queue.

## Matching rules and limits

- Compare every pair. Flag equal headlines after folding case and whitespace, or equal URLs after removing `utm_*`, `fbclid` and `gclid`.
- A match prompts review. Only an approved merge within one outlet reduces the count. Related coverage across outlets stays separate.
- Count connected sets of approved merges once. Retain every source clip. The log includes candidate pairs only.
- No article text, redirect resolution or semantic matching is involved. A shared headline cannot prove syndication. The interface assumes a trusted, fixed dataset and does not accept imports.

## Tests

The app runs in a browser. For the optional matching and counting tests, use Node.js 18 or newer.

```sh
node --test review.test.js
```
