import { ref } from 'vue';
import { IRole } from '@/stores/interfaces/roles/interface';

const useDolznUser = () => {
  const allRoles = ref<IRole[]>([]);
  const choosedRole = ref<IRole | null>(null);
  const loading = ref(false);

  const fetchRoles = async (): Promise<void> => {
    // Empty implementation
  };

  const createRole = async (data: { name: string; description: string }): Promise<IRole | null> => {
    return null;
  };

  const updateRole = async (name: string, description: string): Promise<IRole | null> => {
    return null;
  };

  const deleteRole = async (): Promise<boolean> => {
    return false;
  };

  const handleChoose = (role: IRole | null): void => {
    choosedRole.value = role;
  };

  return {
    allRoles,
    choosedRole,
    loading,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    handleChoose
  };
};

export default useDolznUser;
