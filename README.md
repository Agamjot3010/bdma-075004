# Quick Commerce Order Management

**BDMA · Individual Assignment 1 · Agamjot Singh · 075004**

This MongoDB study compares dispatch workload and delivered basket value across four fictional Delhi stores using synthetic data for 1–14 December 2026.

| Store | Deliveries | Delivered value (INR) |
|---|---:|---:|
| Hauz Khas | 137 | 84,663 |
| Dwarka | 143 | 82,613 |
| Saket | 129 | 79,113 |
| Rohini | 119 | 76,739 |
| Total | 528 | 323,128 |

Dwarka handled the most deliveries. Hauz Khas recorded ₹2,050 more in sales because its average delivered basket was larger. Use delivery count for workload reviews and basket value for sales comparisons.

## Data preparation

Of 603 rows, three were duplicates and four were unusable. Thirteen rows were repaired. The 596 retained orders include 68 cancellations (11.41%). Cancelled baskets are excluded from sales.

Orders embed basket lines and reference customers, products and stores. Store totals and item totals reconcile to ₹323,128. The synthetic sample cannot establish real demand.

AI disclosure — ChatGPT assisted with data generation, queries, validation and documentation.
