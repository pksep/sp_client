import { IFullUser } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { isArrayFullUser } from '@/utils/guards/users/is-full-user';
import { handleScroll } from '@/utils/pagination';
import { IPaginationReturnData } from '@pksep/zod-shared';
import { ModelUser } from '@/stores/users';
import { storeToRefs } from 'pinia';
import { onMounted } from 'vue';
import { ref, watch } from 'vue';

const useUsersTable = (callbacks: { search?: () => Promise<void> } = {}) => {
  const usersStore = useUsersStore();

  const { getUsersPaginate, getUserBan, getUsersCount } =
    storeToRefs(usersStore);
  const currentPage = ref<number>(1);
  const users = ref<IFullUser[]>([]);
  const searchStr = ref<string>('');
  const totalCount = ref<number>(0);
  const state = ref<{
    isScrolling: boolean;
    isArchiveUsers: boolean;
  }>({
    isScrolling: false,
    isArchiveUsers: false
  });
  const roleId = ref<number>(null);

  watch(
    () => searchStr.value,
    async newSearchString => {
      searchStr.value = newSearchString;
      currentPage.value = 1;
      usersStore.clearUsersFromPagination();
      await fetchUsersWithPagination();
      await callbacks.search?.();
    }
  );

  watch(
    () => roleId.value,
    async () => {
      searchStr.value = '';
      currentPage.value = 1;
      usersStore.clearUsersFromPagination();
      await fetchUsersWithPagination();
      await callbacks.search?.();
    }
  );

  const fetchUsersWithPagination = async (): Promise<
    IPaginationReturnData<ModelUser>
  > => {
    const res = await usersStore.getAllUsersPagination({
      light: false,
      searchSring: searchStr.value,
      ban: state.value.isArchiveUsers,
      page: currentPage.value,
      ids: []
    });

    totalCount.value = res.count;

    if (isArrayFullUser(getUsersPaginate.value)) {
      users.value = getUsersPaginate.value;
    } else {
      users.value = [];
    }
    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    currentPage.value++;
    await fetchUsersWithPagination();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getUsersCount.value,
      itemsLength: getUsersPaginate.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  onMounted(() => {
    usersStore.clearUsersFromPagination();
  });

  return {
    callPagination,
    fetchUsersWithPagination,
    users,
    searchStr,
    getUsersCount,
    getUserBan,
    getUsersPaginate,
    totalCount,
    paginationFetch
  };
};

export default useUsersTable;
