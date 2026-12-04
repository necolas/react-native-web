export const getMean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export const getStdDev = (values: number[]) => {
  const mean = getMean(values);
  return Math.sqrt(getMean(values.map((value) => (value - mean) ** 2)));
};
