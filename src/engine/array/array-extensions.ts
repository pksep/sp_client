/**
 * Возвращает новый массив, содержащий только уникальные элементы исходного массива.
 *
 **/
Object.defineProperty(Array.prototype, 'unique', {
  value: function () {
    return [...new Set(this)];
  }
});
