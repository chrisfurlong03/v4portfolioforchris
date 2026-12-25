---
order: 3
title: "NetLeak: When Benchmarks Give Away the Answer"
summary: How much of a model's accuracy on network traffic survives once it can't see who sent the packets?
meta: Course project with Winston Li · CMSC 25422, Machine Learning for Computer Systems · Python, scikit-learn, LightGBM
img: /images/thumb-netleak.svg
color: "#fecaca"
links:
  - label: Code and report on GitHub
    url: https://github.com/chrisfurlong03/netleak
---

Some benchmarks ask a model to look at network packets and work out something about the computer that sent them. But packets also carry addresses and port numbers, and a model can score well just by recognizing the machine.

Winston Li and I measured how big that effect is on two public benchmarks. I worked on operating system detection: 12,439 samples, 13 operating systems. Winston worked on identifying video streaming services.

![Bar chart of random forest balanced accuracy on operating system detection. All packet fields: 100%. Without fields the benchmark bans: 77.4%. Also without other identifying fields: 63.2%. Twelve simple features: 70.4%. The published benchmark score is 77.1%.](/images/netleak-os.svg "Random forest accuracy on operating system detection as identifying fields are taken away.")

## What I found

- **With every field visible, the score is perfect.** That says more about the dataset than about the model.
- **Removing the fields the benchmark bans drops random forest accuracy from 100% to 77.4%,** close to the published 77.1%.
- **Twelve simple features beat tens of thousands of packet bits** once the remaining identifying fields were gone, at 70.4% against 63.2%.

## The catch

Every operating system in the benchmark was recorded from a single machine. That means nobody can tell whether a model has learned "Windows 10" or "that particular computer". Some of the fields we removed also carry real information about the operating system, so the second drop isn't all leakage.

On the video benchmark, where a fairer test was possible, Winston's LightGBM model fell from 76.0% to 45.5% when it was tested on computers it hadn't seen before. That result rests on a single split of 13 computers, so the exact number is noisy.
