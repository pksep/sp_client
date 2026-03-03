export const useFilterFetch = async (
  data,
  fn,
  params,
  filterNames = ['isFilteredByAttention', 'isFilteredByDate', 'isFilteredByOwn']
) => {
  const isFilteredByAttention = filterNames[0];
  const isFilteredByDate = filterNames[1];
  const isFilteredByOwn = filterNames[2];

  const parametrs = {
    ...data,
    [isFilteredByAttention]: params.isSortedByAttention,
    [isFilteredByDate]: params.isSortedByDate,
    [isFilteredByOwn]: params.isSortedByOwn
  };

  await fn.fetch(parametrs);
};
