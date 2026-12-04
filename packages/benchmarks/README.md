# Benchmarks

To work on the benchmarks locally from monorepo root:

```
pnpm --filter benchmarks dev
```

The dev server uses the development build of React, which is slower. To measure timings, use a production build:

```
pnpm --filter benchmarks build
pnpm --filter benchmarks preview
```

## Notes

These benchmarks are approximations of extreme cases that libraries may encounter. Their purpose is to provide an early-warning signal for performance regressions. Each test report includes the mean and standard deviation of the timings, and approximations of the time spent in scripting (S) and layout (L).

The components used in the render benchmarks are simple enough to be implemented by multiple UI or style libraries. The benchmark implementations and the features of the style libraries are _only approximately equivalent in functionality_.

No benchmark will run for more than 20 seconds.

### Mount deep/wide tree

These cases look at the performance of mounting and rendering large trees of elements that use static styles.

### Update dynamic styles

This case looks at the performance of repeated style updates to a large mounted tree. Some libraries choose to inject new styles for each "dynamic style", whereas others choose to use inline styles.

## Example results

### MacBook Pro (Apple M5)

MacBook Pro (Mac17,2); Apple M5; 32 GB RAM; macOS 27.0.1. Google Chrome 158 (headless).

Typical render timings: mean ± standard deviations.

| Implementation            | Mount deep tree (ms) | Mount wide tree (ms) | Dynamic update (ms) |
| :------------------------ | -------------------: | -------------------: | ------------------: |
| `css-modules`             |     `04.66` `±00.82` |     `06.44` `±01.12` |    `01.68` `±00.33` |
| `inline-styles`           |     `06.63` `±00.78` |     `07.42` `±01.13` |    `02.13` `±00.41` |
| `react-native-web@0.22.0` |     `05.99` `±00.81` |     `06.27` `±00.86` |    `03.01` `±00.46` |
| `styleq`                  |     `05.61` `±00.76` |     `06.12` `±00.98` |    `01.58` `±00.35` |
| `stylesheet`              |     `05.46` `±00.63` |     `05.84` `±01.21` |    `02.55` `±00.61` |
