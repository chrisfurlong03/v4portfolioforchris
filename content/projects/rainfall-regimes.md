---
order: 2
title: Mapping Ethiopia's Rainfall Regimes
summary: Interactive tools for the Ethiopian Meteorological Institute that group places by when their rain falls.
meta: Project Cirrus, University of Chicago · Python, scikit-learn, tslearn, JAX, xarray, marimo
img: /images/thumb-regimes.svg
color: "#fde68a"
links:
  - label: Code on GitHub
    url: https://github.com/chrisfurlong03/seasonal_mask
---

Ethiopia doesn't have one rainy season. The western highlands get a long summer season, while the south gets two short ones with a dry summer in between. A forecast of "the start of the rains" only makes sense if you know which pattern a place follows.

I made tools that let forecasters find those patterns and choose the areas where a given season matters.

![Map of Ethiopia split into five colored rainfall clusters: west, central and northern highlands, northeast, a central band, and the south and southeast.](/images/regimes-map.png "Five clusters, grouped by the shape of their average weekly rainfall. Blank areas get too little of their rain in the summer season to be included.")

## Rainfall clustering

Each grid cell becomes a curve of average weekly rainfall, and cells with similar curves are grouped together. By default the curves are standardized, so places are matched on timing rather than on how much it rains. I used time-series K-means and Gaussian mixture models, and wrote a partially parallelized Soft-DTW version of K-means in JAX/Metal, which can match curves that have the same shape but are shifted in time.

![Five small charts of weekly rainfall through the year, one per cluster. Two have a single long or tall summer peak of around 60 millimeters a week or more, one has a smaller summer peak, one is fairly even, and one has two peaks in spring and autumn.](/images/regimes-curves.png "Weekly rainfall in each cluster. Colored lines are the cluster averages; cluster 1, in the south, has two separate seasons.")

## Seasonal masks

The second tool is an interactive marimo notebook. You pick the months, the years and a rainfall threshold, and it maps the areas that count as having that season, then saves the mask for use in other forecasting work.
