---
order: 1
title: Detecting the Start of Ethiopia's Rainy Season
summary: A model that decides, day by day, whether the rains have really started or whether it's a false start.
meta: Project Cirrus, University of Chicago · December 2025 – Present · Python, scikit-learn, xarray, GeoPandas, Slurm
img: /images/thumb-onset.svg
color: "#bae6fd"
links:
  - label: Code on GitHub
    url: https://github.com/chrisfurlong03/stopping_rule_2
---

Farmers want to plant when the rainy season starts. The trouble is that a few days of heavy rain can be followed by a long dry spell, which can kill young crops. In the data I worked with (2000–2024), about one in five of these early wet spells turned out to be a false start.

Waiting removes the doubt, but it costs time: confirming an onset from rainfall observations alone takes another two weeks or so on average. I built a rule that tries to make the call sooner without being fooled as often.

![Two example timelines. In the first, three wet days are followed by 21 days with no 7-day dry spell, so it counts as an onset. In the second, three wet days are followed by seven dry days in a row, so it is a false start.](/images/onset-definition.svg "What counts as an onset: three wet days adding up to more than 20 mm, then 21 days without a 7-day dry spell.")

## How it works

- **Ask every day.** Once a wet spell appears, the model estimates the chance that it's the real onset. It asks again each day as new rain is observed and less of the window has to be forecast.
- **Combine three kinds of evidence.** It uses the district's rainfall history, recent CHIRPS satellite rainfall, and an ensemble of AIFS weather forecasts.
- **Only speak when confident.** The rule declares an onset when the calibrated probability passes a fixed threshold. If it never does, observations settle it.

The model is a calibrated logistic regression, with separate versions for each day after the wet spell.

## How I tested it

I built about 159,000 daily decisions across 345 districts in Amhara and Oromia, then used leave-one-year-out cross-validation: each year is predicted by a model that never saw it. I compared the rule with declaring at the first wet spell and with simply waiting, looking at false onsets and at how many days each approach costs.

One caveat is that the AI forecast model was itself trained on most of those years, so the benefit it adds here is probably optimistic.

## Getting it into use

I also engineered a pipeline that pulls six rainfall and forecast sources, averages them over each district, and produces onset maps and diagnostics in real time. It supported an AI forecasting pilot program with more than 60,000 farmers.
