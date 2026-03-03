import { ref } from 'vue';

const useSelectTablePrint = () => {
  const isOpen = ref<boolean>(false);

  const handleOpen = (): void => {
    isOpen.value = true;
  };

  const handleClose = (): void => {
    isOpen.value = false;
  };

  return { isOpen, handleClose, handleOpen };
};

export default useSelectTablePrint;
