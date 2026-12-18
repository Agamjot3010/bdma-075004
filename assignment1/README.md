# Quick Commerce Order Management
**Agamjot Singh | 075004 | BDMA | Assignment 1**

How should an operations manager compare stores when the busiest store does not handle the highest basket value? In this fictional Delhi network, Dwarka delivered 143 orders worth ₹82,613. Hauz Khas delivered 137 worth ₹84,663. Use order count to assess dispatch workload and delivered merchandise value to track sales. Neither measure establishes profit.

## Reproduce the work

Open a terminal inside the extracted assignment1 folder. Use Python 3.12 with its standard library, MongoDB 7.0 and mongosh with a running local server. The JSON files are included, so regeneration is optional.

~~~sh
python prepare.py
mongosh --quiet --file load.js
mongosh --quiet --file queries.js
python verify.py
~~~

The loader uses qc075004 and stops if any target collection exists. For a second import change the database name in both JS files to another unused name. To repeat just the analysis, run queries.js again. Compare its six labelled outputs with [results.json](results.json). The Python check independently compares the saved results with the clean files. It does not read the live server. Keep credentials out of Git.

## Source and model

Original synthetic coursework data, freely shareable for this exercise. No customer details or external records were used. Seed 75004 produces 600 orders on 1–14 December 2026, 07:00–21:59 IST. The generator uniformly selects a day, minute, store and customer, samples 1–5 distinct products and assigns 1–3 packs each. Each order has a 10% cancellation probability. Customers draw Basic or Plus with probabilities 2/3 and 1/3. Product prices stay fixed. The generator then injects documented defects to simulate an import. Random variation cannot establish real demand or membership effects.

Each order represents one checkout at one store by one customer, including cancelled checkouts. See [sample documents](samples.json) for all four collections.

| Parent | Link from orders | Relationship and design |
|---|---|---|
| customers | customerId → customers._id | Many orders per customer. A reference keeps the current tier in one place. |
| stores | storeId → stores._id | Many orders per store. A lookup supplies the area without duplicating names. |
| orders | items array | Embed 1–5 lines because they are small and read with the checkout. |
| products | items.productId → products._id | Many orders can contain each product. Reference its description and retain the checkout price on the line so a later catalogue change cannot rewrite past sales. |

## Data dictionary

All fields are mandatory and non-null in the clean data. Numbers are whole units. Each collection uses unique string identifiers.

| Collection and field | Type | Meaning and valid values |
|---|---|---|
| customers._id | String | C001–C120, synthetic buyer |
| customers.tier | String | Basic or Plus, membership during the exercise |
| stores._id | String | S1–S4, fulfilment site |
| stores.area | String | Saket, Hauz Khas, Dwarka or Rohini |
| products._id | String | P01–P16, catalogue SKU |
| products.name | String | Non-empty product and pack size from products.json |
| products.price | Integer | Positive INR per pack |
| orders._id | String | O0001–O0600, checkout key with gaps after cleaning |
| orders.placed | BSON Date | Checkout time in the study window. ISO strings with +05:30 in JSON become UTC instants on import. |
| orders.customerId, orders.storeId | String | Existing buyer and store keys respectively |
| orders.status | String | Delivered or Cancelled |
| orders.items | Array of objects | One line per distinct SKU |
| items.productId | String | Existing catalogue key |
| items.qty | Integer | 1–3 packs |
| items.unitPrice | Integer | INR per pack at checkout, equal to catalogue price for this period |
| orders.amount | Integer | Sum of quantity × unit price in INR before fees, discounts or taxes. Cancelled amounts represent abandoned baskets. |

## Cleaning evidence

[Raw orders](raw_orders.json) → [row-level audit](audit.json) → [clean orders](orders.json). Source rows are numbered from 1. The defects are disjoint. Master records passed unique-key, field and type checks. Valid high-value orders were kept.

| Check | Before | After | Decision |
|---|---:|---:|---|
| Duplicate order keys | 3 | 0 | Keep the first identical record. Conflicting copies stop processing. |
| Missing customer | 1 | 0 | Exclude because buyer identity cannot be inferred. |
| Unknown store | 1 | 0 | Exclude S9. Customer and product links also checked. |
| Impossible date | 1 | 0 | Exclude 32 December. |
| Invalid quantity | 1 | 0 | Exclude the entire basket to avoid understating its value. |
| Status variants | 6 | 0 | Trim spaces and standardise case. |
| Amount stored as text | 4 | 0 | Convert numeric strings to integers. |
| Incorrect amount | 3 | 0 | Recalculate from validated quantities and prices. |

603 rows − 3 copies − 4 unusable orders = **596 orders**. Repairs kept 13 rows. A second pass returns identical data. Exclusions could affect comparisons if errors cluster by store.

## Reading the six MongoDB outputs

1. **Largest delivered baskets.** Filter by status, project store and amount, sort highest first and break ties by ID. O0502 in Rohini leads at ₹2,163. The top three are examples, not typical baskets.
2. **Status counts.** Group before summing. Of 596 orders, 528 were delivered (₹3,23,128) and 68 cancelled (₹40,472). The cancellation rate is 68 ÷ 596 = 11.41%. Exclude cancelled amounts from delivered value.
3. **Multi-pack milk demand.** 67 delivered orders included at least two milk packs. $elemMatch makes both conditions apply to the same item. Otherwise one milk pack and two tea packs could incorrectly qualify.
4. **Store performance.** Group delivered orders by store before joining area labels. Hauz Khas averaged ₹618 per delivery versus ₹578 in Dwarka, explaining the reversal in the rankings.
5. **Product mix.** Unwind only after filtering delivered orders. Potatoes led by packs (225), while coffee led by value (₹56,935). Sum line values here because repeating the basket amount for each item would inflate sales.
6. **Membership mix.** Join customer tiers and count all checkouts. Basic accounts placed 417 and Plus accounts placed 179. These are order counts. A repeat buyer contributes more than once.

The store and product breakdowns both total ₹3,23,128. The tier counts sum to 596. These checks help detect records lost in joins or counted twice after unwinding.

**AI disclosure** — ChatGPT assisted with synthetic data generation, schema design, cleaning, query development, verification and documentation.
