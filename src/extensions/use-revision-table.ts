import { isNaN } from 'lodash';
import { showMessage } from '@/utils/';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import { IRevisionEmits } from '@/components/Sclad/Revision/interfaces/interfaces';

const revisionTable = <State>({
  state,
  emit,
  typeObject
}: {
  state: any | State;
  emit: IRevisionEmits;
  typeObject: RevisionEntityTypes;
}) => {
  const unmountPrompt = (): void | false => {
    if (!typeObject) return false;

    const data = {
      quantity: state.updateQuantity,
      entityId: state.selected.id,
      entityType: typeObject,
      userId: state.userId
    };
    state.selected.updateQuantity = data.quantity;
    emit('unmount', data);
    state.openDialog = false;
  };

  const updateQuantity = (entity: any, input: number): void => {
    let newCount = input;
    state.updateQuantity = Number(newCount);

    if (isNaN(newCount)) {
      newCount = 0;
      return showMessage('', 'Неверно переданы параметры', 'e');
    }

    if (newCount < entity?.in_kit) {
      return showMessage(
        '',
        'Остаток на складе не может быть меньше кол-ва в наборах',
        'e'
      );
    }

    state.openDialog = true;
    state.selected = entity;
  };
  return { updateQuantity, unmountPrompt };
};

export default revisionTable;
