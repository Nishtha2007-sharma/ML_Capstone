# MLVERSE — Interactive Machine Learning Learning & Simulation Platform

A browser-based educational platform aligned with the supplied four-unit Machine Learning syllabus.

## Run it

**Option 1:** Open `index.html` directly in a modern browser.

**Option 2 (recommended):** From this folder run:

```bash
python -m http.server 8085
```

Then visit http://localhost:8085

No build step, package installation, backend, or external JavaScript dependency is required. Google Fonts are optional; the interface falls back to local system fonts if offline.

## Included

- Four syllabus units with topic pages, explanations, formulas and Python examples.
- Progress checklist saved in browser localStorage.
- Interactive canvas-based 3D point-cloud view: drag to rotate, wheel to adjust orbit, and inspect feature geometry.
- K-Means iteration controls with centroid updates and WCSS calculation.
- Linear regression OLS reference metrics and adjustable slope/intercept view.
- Data-quality explorer with injected outliers, noise and imputation controls.
- Calculated KNN, polynomial model-fit, PCA, hierarchical clustering and K-fold validation experiments.
- Chapter concept checks, viva preparation and code reference cards.

## Notes on simulations

The K-Means and regression views perform calculations on generated sample data. The 3D view is a custom perspective projection rendered on Canvas (not a static image). The secondary panels also perform numerical calculations on generated teaching data. These are compact educational implementations, not a replacement for a full Scikit-learn workflow on a real dataset. Python snippets are reference examples and are not executed in the browser.

## Project structure

- `index.html` — application shell
- `styles.css` — responsive styling and themes
- `content.js` — syllabus, topic explanations and quiz content
- `simulations.js` — generated data, 3D projection and core algorithm calculations
- `app.js` — navigation, learning views, controls, quizzes and progress

## Algorithm calculations in the lab

The lab now computes more than static illustrative values on its generated sample data:

- **K-Means:** nearest-centroid assignments, centroid updates and within-cluster sum of squares (WCSS).
- **Linear regression:** adjustable prediction line with live RMSE, MAE and R² calculations; the sample data also provides an OLS reference fit.
- **KNN:** nearest-neighbour search in the generated feature space, majority voting, vote counts and confidence; the query point and neighbour links are drawn in the view.
- **Data cleaning:** missing-value detection, mean/median imputation, IQR outlier detection and retained-row counts.
- **PCA:** covariance matrix, eigenvalue/eigenvector estimation, explained variance and projection onto the first two principal components.
- **K-fold validation:** per-fold train/validation split and held-out RMSE calculations.
- **Hierarchical clustering:** agglomerative centroid-linkage merges with recorded merge distances.
- **Model fit:** polynomial regression fitted on a training split and evaluated on a held-out split to compare training and validation MSE.

All experiments use generated teaching data in the browser. They are intended for learning and are not a replacement for a full Scikit-learn workflow on a real dataset.
