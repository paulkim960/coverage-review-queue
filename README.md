# Coverage review queue

**Nine fictional clips yield six to eight placements depending on the counting rule.** A daily digest might count updates separately. A report on distinct article pages might count each page once.

| Rule | Count | What changes |
| --- | ---: | --- |
| Group by headline alone | **6** | Three pairs share titles. This hides a second outlet and a separate edition. |
| Keep updates | **8** | Merge only the extra tracking link. Preserve both outlets, both editions and both versions of the revised story. |
| Combine updates | **7** | Also merge the original story and its revision at the same URL. |

**[Open the live demo](https://paulkim960.github.io/coverage-review-queue/)** and click **Try the 8-placement example**. Select **Outlet E** (C07 / C08) and click **Merge · count once** to see the total fall to seven. **Reset demo** restores all nine clips with no decisions.

The three example counts use fixed rules. Your review runs separately and starts with all clips counted. The example button replaces your current decisions. These totals illustrate editorial choices on synthetic data and do not measure accuracy.

Download the files and open `index.html` in a browser. No server, build step, dependencies or network connection required. All nine clips, outlet names and URLs are fictional.

[![Nine fictional clips reviewed using the rule that keeps updates separate](docs/preview.jpg)](https://paulkim960.github.io/coverage-review-queue/)

## Review the evidence

| Pair | What to check | Suggested decision |
| --- | --- | --- |
| C01 / C02 | One link contains a newsletter tracking tag. Both links refer to week 3. | Merge. The total drops from nine to eight. |
| C03 / C04 | Two outlets share a headline. | Mark related. Both placements count. |
| C05 / C06 | The URL identifies morning and evening editions. | Keep separate. |
| C07 / C08 | The headline changed at the same address. | Decide whether an update warrants a new placement. |

### Same headline, two placements

| C03 / C04 · Two outlets | C05 / C06 · Two editions |
| --- | --- |
| ![Outlets B and C used the same headline. The reviewer marked the clips as related and counted both.](docs/outlets.jpg) | ![Outlet D published morning and evening editions at different URLs. The reviewer kept both.](docs/editions.jpg) |

<details>
<summary>C07 / C08 · See how merging a revision brings the count down to seven</summary>

![All four pairs reviewed. Outlet E changed its headline at the same address, so the reviewer counted both versions as one placement.](docs/merged-update.jpg)

</details>

Use **Pending** to work through the queue, **Reviewed** to undo a decision and **Export review log** to save the pair evidence and decisions as JSON. Refresh or reset to start over. The unmatched clip C09 counts toward the total without appearing in the queue.

## Matching rules and limits

- Compare every pair. Flag equal headlines after folding case and whitespace, or equal URLs after removing `utm_*`, `fbclid` and `gclid`.
- The eight-placement example merges same-outlet pairs with both a matching headline and matching cleaned URL. The seven-placement example only requires a matching cleaned URL within one outlet.
- A match prompts review. Only an approved merge within one outlet reduces the count. Related coverage across outlets stays separate.
- Count connected sets of approved merges once. Retain every source clip. The log includes candidate pairs only.
- No article text, redirect resolution or semantic matching is involved. A shared headline cannot prove syndication. The interface assumes a trusted, fixed dataset and does not accept imports.

## Tests

The app runs in a browser. For the optional matching and counting tests, use Node.js 18 or newer.

```sh
node --test review.test.js
```
