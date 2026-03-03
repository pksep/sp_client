const base64ToFile = (
  base64String: string,
  filename: string = 'image.png',
  mimeType: string = 'image/png'
) => {
  const byteCharacters = atob(base64String);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  const file = new File([byteArray], filename, { type: mimeType });

  return file;
};

export default base64ToFile;
