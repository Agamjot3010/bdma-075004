# OTT Platform Analytics | Netflix Global Top 10 films
Agamjot Singh · 075004 · BDMA Assignment 2 · Individual

[Read the six-page report](BDMA_075004_OTT_Report.pdf)

## Source and scope
[Netflix methodology](https://about.netflix.com/en/news/top-10-things-about-netflix-top-10) · [Archived global TSV](https://github.com/Trent-Menard/NetflixBackendRecreation/blob/6eae4d5b2f2cf5e9c811848ce9fe8e3071eef202/all-weeks-global.tsv)

Netflix published global rankings. This study uses a third-party historical snapshot, not a current feed. The archive covers 4 July 2021 to 18 September 2022. Redistribution permission for the underlying chart data has not been established. This package supplies retrieval code and aggregates only. The data files stay outside Git. Source attribution and the exact snapshot are linked above.

The sample uses the 13 consecutive Sundays from 5 June through 28 August 2022, before the 2023 ranking change. Every week includes ten positions in each of two film categories. TV seasons are excluded to keep the unit comparable. A document is one film appearance in a weekly category chart. Films may recur. Global aggregates cannot answer country expansion, profitability or subscriber churn questions.

## Atlas and local reproduction
The existing Atlas database is bdma_a2_075004, collection films, on DBMS. In an authenticated mongosh session opened from this directory, use load("queries.js") only. Do not reimport the existing collection. No login details are distributed.

Run from assignment2 with Python 3.12, internet access for the first download, mongosh and a local MongoDB server. The database is bdma_a2_075004. Assignment 1 is independent.

~~~sh
python prepare.py
mongosh --quiet --file load.js
mongosh --quiet --file queries.js
python prepare.py
~~~

The first command retrieves source.tsv and verifies the Git blob hash. Alternatively save the linked raw TSV as source.tsv. It regenerates films.json and audit.json and checks saved results.json. Load once into an empty target. Compare the printed JSON with results.json. The last Python command checks the saved file, not the live database. To validate new output, save the printed JSON in place of results.json in a working copy before running Python again.

## Validation and model
The original 2,560 rows include both TV and films. Date and category filters exclude 2,300 rows by design. All 260 remaining rows passed validation. All 26 charts contained ranks 1 through 10 exactly once. No duplicate film keys, missing required values or nonpositive hours occurred. Season title was N/A for every film and was omitted along with unused cumulative weeks. Keep large hour totals because hits can attract unusually high viewing. No imputation. See audit.json and prepare.py.

| Field | Type | Definition |
|---|---|---|
| _id | string | Unique week, category and trimmed film title joined by a vertical bar |
| week | BSON date | Week ending Sunday, ISO date converted on import |
| category | string | Films (English) or Films (Non-English) |
| title | string | Nonempty show_title, exact spelling |
| rank | integer | weekly_rank, 1 to 10 within the category |
| hours | integer | weekly_hours_viewed, positive global hours for this film-week |
| nextId | string or null | Candidate key seven days later, null only in the final week |

Only nextId permits null. A missing next-week match means the film left the observed chart. Title changes can mimic exits and identical names can conflate films. A single collection permits a self-join without copying future results into each record.

## P1 · Content portfolio review
Which language category should the global content strategy lead investigate first for a merchandising test? Group all 260 appearances by category, count slots to check equal coverage, then sum hours and sort by label. Divide each sum by 3,272,000,000 hours across both lists.

| Category | Slots | Hours | Share |
|---|---:|---:|---:|
| English | 130 | 2,548,320,000 | 77.88% |
| Non-English | 130 | 723,680,000 | 22.12% |

Start with an English-film collection test and retain a non-English comparison group. Measure incremental viewing per exposed account before changing placement. Duration, catalogue size and existing promotion can affect hours. These shares describe charted films only. They do not justify a 78% acquisition budget.

## P2 · Weekly promotion scheduling
Should the merchandising manager carry films forward automatically or refresh placements each week? Compare the upper and lower halves of each ten-position list. The midpoint gives equal exposure counts without choosing a cut-off after seeing the result. The analysis uses the 12 starting weeks ending 5 June to 21 August. Reserve 28 August for follow-up, avoiding 20 artificial exits.

First filter out null nextId. Join nextId to the same collection’s unique _id. An empty match array contributes zero and a single match contributes one. Group by current rank band and divide matches by all eligible appearances in that band.

| Current rank | Returned | Eligible | Next-week return |
|---|---:|---:|---:|
| 1–5 | 97 | 120 | 80.83% |
| 6–10 | 33 | 120 | 27.50% |

The 53.33 percentage-point gap supports testing a second week of placement for top-half films while reviewing lower-half slots weekly. Compare against randomized rotation before rollout. Rank may reflect existing popularity. These are repeated chart appearances, not independent customers or measures of subscriber retention.

### Language check
The split pipeline uses the same match and join, then groups by category and rank band. English returns were 50/60 versus 15/60 and non-English returns were 47/60 versus 18/60. Each pair lists the top half first.

## Checks and disclosure
Both primary pipelines ran on MongoDB 7.0 locally and on Atlas. The additional breakdown by language ran on Atlas. Python independently summed hours and tested key membership. The two groups account for 240 eligible rows and 130 returns. See queries.js, results.json and prepare.py.

AI disclosure — ChatGPT assisted with source selection, preparation, queries, verification and writing.
