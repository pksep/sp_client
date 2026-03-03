const printRequest = (WinPrint: Window) => {
  WinPrint.document.close();
  WinPrint.focus();
  WinPrint.print();
  WinPrint.close();
};

export const printPage = (selector: string): void => {
  const prtHtml = document.querySelector(selector).innerHTML;

  let stylesHtml = '';
  for (const node of [
    ...document.querySelectorAll('link[rel="stylesheet"], style')
  ]) {
    stylesHtml += node.outerHTML;
  }

  const WinPrint = window.open(
    '',
    '',
    'left=0,top=0,width=800,height=900,toolbar=0,scrollbars=0,status=0'
  );

  WinPrint.document.write(`<!DOCTYPE html>
  <html>
    <head>
      ${stylesHtml}
    </head>
    <body>
      ${prtHtml}
    </body>
  </html>`);

  const images = WinPrint.document.getElementsByTagName('img');
  let loadedImagesCount = 0;

  const onImageLoad = () => {
    loadedImagesCount++;
    if (loadedImagesCount === images.length) {
      printRequest(WinPrint);
    }
  };

  Array.from(images).forEach(image => {
    if (image.complete) {
      onImageLoad();
    } else {
      image.onload = onImageLoad;
    }
  });

  if (images.length === 0) {
    printRequest(WinPrint);
  }
};
