import { ref, onMounted, EmitFn, Ref } from 'vue';

interface IModalReturned {
  destroyModalLeft: Ref;
  destroyModalRight: Ref;
  hiddens: Ref;
  destroyModalF(methodName?: string, rest?: any): void;
}

/**
 * Функция расширения модальных окон.
 * @returns
 */
export function useModal(emits: EmitFn): IModalReturned {
  const destroyModalLeft = ref('left-block-modal');
  const destroyModalRight = ref('content-modal-right-menu');
  const hiddens = ref('display: none;');

  const destroyModalF = (methodsName = '', ...rest) => {
    destroyModalLeft.value = 'left-block-modal-hidden';
    destroyModalRight.value = 'content-modal-right-menu-hidden';
    hiddens.value = 'display: none;';

    try {
      if (methodsName) {
        emits(methodsName, ...rest);
      }
    } catch (err) {
      console.error(err, 'useModal');
    }
  };

  onMounted(() => {
    destroyModalLeft.value = 'left-block-modal';
    destroyModalRight.value = 'content-modal-right-menu';
    hiddens.value = 'opacity: 1;';
  });

  return { destroyModalLeft, destroyModalRight, hiddens, destroyModalF };
}
