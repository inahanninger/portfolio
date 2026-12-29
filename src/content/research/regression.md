---
order: 4
title: Optimisation Methods for Linear Regression
kicker: Oxford · 2019, revised 2026
meta: B1 Engineering Computation · Third-year report
links:
- label: Read the report (PDF)
  href: reports/linear-regression.pdf
- label: Original code on GitHub
  href: https://github.com/inahanninger/B1-Optimisation-Linear-Regression
- label: Bias and variance experiment
  href: https://github.com/inahanninger/B1-Optimisation-Linear-Regression/blob/master/biasvariance.m
---

I compared least squares, ridge and L1 regularisation in MATLAB. In the original coursework, a house-price model using every feature did far worse than one using a single predictor.

This revised edition traces that to how the data was split. The rows were ordered by town, so the model was tested on areas unlike those it had learnt from. Shuffling them cut the mean squared error from 370 to 27.
