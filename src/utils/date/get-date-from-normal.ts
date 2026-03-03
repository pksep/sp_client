const getDateFromNormal = (value?: string | null): Date | null => {
  if (!value) return null;

  const [day, month, year] = value.split('.');

  if (month === undefined || year === undefined) {
    return new Date(value);
  }

  return new Date(Date.UTC(+year, +month - 1, +day));
};
export default getDateFromNormal;
