import { getCurrentInstance } from 'vue';

const useTransate = () => {
  const instance = getCurrentInstance();

  const $tt = instance.appContext.config.globalProperties.$tt;

  return {
    instance,
    $tt
  };
};

export default useTransate;
