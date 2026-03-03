export const defaultParametrsDetal = {
  preTime: {
    name: 'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
    ez: 'ч',
    znach: 0
  },
  helperTime: { name: 'Норма времени вспомогательная', ez: 'ч', znach: 0 },
  mainTime: { name: 'Норма времени на сборку', ez: 'ч', znach: 0 }
};

export const defaultParametrsCbedProduct = {
  ez: 'ч',
  name: 'Норма времени на сборку',
  znach: 0,
  disabled: true,
  editableZnach: false
};
