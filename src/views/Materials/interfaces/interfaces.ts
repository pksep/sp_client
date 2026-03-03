export interface ICharacteristicTableProps {
  density: CharacteristicItem;
  length: CharacteristicItem;
  width: CharacteristicItem;
  height: CharacteristicItem;
  wallThickness: CharacteristicItem;
  outsideDiameter: CharacteristicItem;
  thickness: CharacteristicItem;
  areaCrossSectional: CharacteristicItem;
}

type CharacteristicItem = {
  used: boolean;
  edizmId: number;
  znach: number;
  shortName: string;
};

export interface IUnitParametr {
  id: number | null;
  name: string;
  shortName: string;
  convertRate: number;
}
