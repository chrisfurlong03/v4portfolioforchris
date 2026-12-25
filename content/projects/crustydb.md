---
order: 4
title: "CrustyDB: Storage and Queries in Rust"
summary: Building the parts of a database that store records on disk, find them again, and join them together.
meta: Course project · CMSC 23500, University of Chicago · Winter 2026 · Rust
img: /images/thumb-crustydb.svg
color: "#ddd6fe"
links:
  - label: Code available on request
    url: "mailto:contact@chrisfurlong.work?subject=CrustyDB%20code"
---

CrustyDB is a teaching database from ChiData at the University of Chicago. I implemented its storage path, from individual records up to files on disk, and three query operators that join and summarize rows. The course framework provided the client, server, SQL translator, planner and buffer pool.

## Making scans faster

I started with inserts. As a file grew, each one could check the same full pages again and again. I added a single hint per file that remembers where the last insert or delete found room, giving the next insert a better place to start.

The bigger cost was in full scans. For every row it returned, a scan looked up how many pages the file had, so reading 1,000 rows meant more than 1,000 lookups. I moved that lookup to the start of the scan, which cut the estimated runtime by about 25%.

![Bar chart of estimated time for 5,000 mixed operations. Looking up the page count for every row: 17.2 milliseconds. Looking it up once per scan: 13.0 milliseconds.](/images/crustydb-scan.svg "Estimated time for 5,000 mixed operations on variable-size records, before and after the change.")

These were back-to-back runs on my own machine in February 2026, measured with Criterion. They cover the storage layer only, not SQL parsing or networking, and both included some experimental code that I later removed.

## Fitting records on a page

Data is stored in 4,096-byte pages. Each record is reached through a small slot that says where its bytes are, so a record can move around the page while its ID stays the same.

![Diagram of a page. From left to right: page header, heap header, slots growing to the right, free space, and records growing to the left.](/images/crustydb-page.svg "Slots grow from one side of the page and records from the other, with free space in between.")

- **Inserts** use open space first, then reuse holes left by deleted records. If there's only enough room in scattered pieces, the page is compacted.
- **Deletes** merge neighboring holes without moving any live records.
- **Updates** happen in place when the new value fits. Otherwise the record moves, to another page if needed.

## Query operators

- **Nested loop join:** compares every pair of rows. It's slow on large inputs, but it can return its first match right away and handles comparisons like "less than".
- **Hash join:** builds a hash table from one input and looks up rows from the other. It's much faster for equality matches, at the cost of memory.
- **Grouped aggregation:** computes sums, counts, minimums, maximums and averages for each group in one pass over the input.

The storage and query code passed 166 tests, covering page boundaries, mixed record sizes, reloading files from disk, joins and grouped results.
