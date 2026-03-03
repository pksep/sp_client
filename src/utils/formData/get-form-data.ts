/**
 *
 * @param {Record<string, string | Blob>} data объект с данными для формы
 * @returns {FormData}
 */
const getFormData = (data: Record<string, string | Blob>): FormData => {
  const formData = new FormData();

  for (const [key, value] of Object.entries(data)) {
    formData.append(key, value);
  }

  return formData;
};

export default getFormData;
