import { ModelMaterial, TypeMaterialCharZnachEnum } from '@pksep/zod-shared';

export const useWorkpieceCharacterizationItems = (
  material: ModelMaterial,
  defaultValue
) => {
  const result = [];

  if (material?.typeMaterial?.characteristics['length'].znach) {
    result.push({
      name: 'Длина (Д)',
      key: 'length',
      ez: 'мм',
      znach:
        material.characteristics['length'].znach || defaultValue?.['length'],
      editable:
        material?.typeMaterial?.characteristics['length'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['width'].znach) {
    result.push({
      name: 'Ширина (Ш)',
      key: 'width',
      ez: 'мм',
      znach: material.characteristics['width'].znach || defaultValue?.['width'],
      editable:
        material?.typeMaterial?.characteristics['width'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['height'].znach) {
    result.push({
      name: 'Высота (В)',
      key: 'height',
      ez: 'мм',
      znach:
        material.characteristics['height'].znach || defaultValue?.['height'],
      editable:
        material?.typeMaterial?.characteristics['height'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['wallThickness'].znach) {
    result.push({
      name: 'Толщина стенки (ТС)',
      key: 'wallThickness',
      ez: 'мм',
      znach:
        material.characteristics['wallThickness'].znach ||
        defaultValue?.['wallThickness'],
      editable:
        material?.typeMaterial?.characteristics['wallThickness'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['outsideDiameter'].znach) {
    result.push({
      name: 'Диаметр (НД)',
      key: 'outsideDiameter',
      ez: 'мм',
      znach:
        material.characteristics['outsideDiameter'].znach ||
        defaultValue?.['outsideDiameter'],
      editable:
        material?.typeMaterial?.characteristics['outsideDiameter'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['thickness'].znach) {
    result.push({
      name: 'Толщина (Т)',
      key: 'thickness',
      ez: 'мм',
      znach:
        material.characteristics['thickness'].znach ||
        defaultValue?.['thickness'],
      editable:
        material?.typeMaterial?.characteristics['thickness'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.typeMaterial?.characteristics['areaCrossSectional'].znach) {
    result.push({
      name: 'Площадь сечения (ПС)',
      key: 'areaCrossSectional',
      ez: 'м.кв',
      znach:
        material.characteristics['areaCrossSectional'].znach ||
        defaultValue?.['areaCrossSectional'],
      editable:
        material?.typeMaterial?.characteristics['areaCrossSectional'].znach !==
        TypeMaterialCharZnachEnum.permanent
    });
  }

  if (material?.characteristics?.['density']?.znach) {
    result.push({
      name: 'Плотность (П)',
      key: 'density',
      ez: 'кг/м.куб',
      znach: material?.characteristics['density'].znach,
      editable: false
    });
  }

  result.push({
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    key: 'mass',
    znach:
      material?.characteristics['mass']?.znach || defaultValue?.['mass'] || 0,
    editable: false
  });

  result.push({
    name: 'Отходы',
    key: 'trash',
    ez: 'кг',
    znach: defaultValue?.['trash'] || 0,
    editable: false
  });

  return result;
};
