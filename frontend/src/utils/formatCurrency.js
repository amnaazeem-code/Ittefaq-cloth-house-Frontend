export const formatCurrency = (value) => {
  if (value === undefined || value === null) return '₨ 0';
  return `₨ ${Math.round(value).toLocaleString('en-PK')}`;
};
export default formatCurrency;
