document.addEventListener('watchRequest', () => {
  copyBufer();
  forEachTd();
});
// document.addEventListener('DOMContentLoaded', () => copyBufer());

function forEachTd(): void {
  const td = document.getElementsByTagName('td');
  for (const item of td) {
    if (isNaN(Number(item.innerText))) continue;
    const find = item.innerText.trim().indexOf('-', 0);
    if (find != -1) item.classList.add('color_red');
  }
}

function copyBufer(): boolean | void {
  const copys = document.querySelectorAll('*[npo-copy]');
  if (!copys) return false;

  copys.forEach((item: HTMLElement) => {
    item.addEventListener('click', () => {
      const { innerText } = item;

      // Создаем временный элемент для копирования
      const tempElement = document.createElement('textarea');
      tempElement.value = innerText;

      // Добавляем временный элемент на страницу
      document.body.appendChild(tempElement);

      // Выделяем текст во временном элементе
      tempElement.select();
      tempElement.setSelectionRange(0, 99999); // Для мобильных устройств

      // Копируем текст в буфер обмена
      document.execCommand('copy');

      // Удаляем временный элемент
      document.body.removeChild(tempElement);
    });
  });
}

export const checlMinusTd = () => forEachTd();
