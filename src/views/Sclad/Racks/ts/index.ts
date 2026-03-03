import { ShelfType } from '@pksep/zod-shared';
import { returnEmptyCell, returnEmptyShelf } from './defaultData';

/**
 * функция генерирует массив стеллажа
 * @param xSize размерность массива по оси X
 * @param ySize размерность массива по оси Y
 * @param currentArray текущий стеллаж
 * @returns
 */
export const generateShelfArray = (
  xSize: number,
  ySize: number,
  currentArray: ShelfType[]
): ShelfType[] => {
  let newArray = currentArray.slice();

  // Удаляем лишние полки сверху вниз
  if (currentArray.length > ySize) {
    newArray = newArray.slice(currentArray.length - ySize);
  }

  // Добавляем недостающие полки сверху вниз
  while (newArray.length < ySize) {
    newArray.unshift(returnEmptyShelf());
  }

  for (let yIndex = 0; yIndex < ySize; yIndex++) {
    // Убеждаемся, что каждая полка имеет массив ячеек
    if (!newArray[yIndex]) {
      newArray[yIndex] = returnEmptyShelf();
    }

    // Удаляем лишние ячейки, если текущий массив ячеек больше нового размера
    if (newArray[yIndex].cells.length > xSize) {
      newArray[yIndex].cells = newArray[yIndex].cells.slice(0, xSize);
    }

    // Добавляем недостающие ячейки
    while (newArray[yIndex].cells.length < xSize) {
      newArray[yIndex].cells.push(returnEmptyCell());
    }

    // Проверяем и корректируем ширину ячеек
    for (let xIndex = 0; xIndex < xSize; xIndex++) {
      if (
        newArray[yIndex + 1]?.cells[xIndex]?.width > 1 &&
        newArray[yIndex + 1]?.cells[xIndex]?.width !==
          newArray[yIndex]?.cells[xIndex]?.width
      ) {
        newArray = newArray.map(currentShelf => {
          return {
            ...currentShelf,
            cells: currentShelf.cells.map((currentCell, cellIndex) => {
              return {
                ...currentCell,
                width:
                  cellIndex === xIndex
                    ? newArray[yIndex + 1]?.cells[xIndex]?.width
                    : currentCell.width
              };
            })
          };
        });
      }
    }
  }

  return newArray;
};
