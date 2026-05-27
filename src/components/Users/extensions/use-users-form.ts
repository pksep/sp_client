import { IUserForm } from '@/components/Users/interfaces/interfaces';
import { TUserFormErrorClass } from '@/extensions/interface/interface';
import { useUsersStore } from '@/stores/users';
import cacheedDecorator from '@/utils/cache/cached-decorator';
import {
  EnumRequisitesUserType,
  RequisiteUserZodType
} from '@pksep/zod-shared';
import { computed, ref, watch } from 'vue';
import { UserRole } from '@/components/Users/constants/roles';

const REQUIRED_REQUISITE_TYPES = [
  EnumRequisitesUserType.phone,
  EnumRequisitesUserType.email,
  EnumRequisitesUserType.telegram,
  EnumRequisitesUserType.adressProps,
  EnumRequisitesUserType.addres
];

const createDefaultRequisite = (
  type: EnumRequisitesUserType
): RequisiteUserZodType => ({
  title: {
    type
  },
  value: ''
});

export const createDefaultRequisites = (): RequisiteUserZodType[] =>
  REQUIRED_REQUISITE_TYPES.map(createDefaultRequisite);

const toRequisitesArray = (requisites: unknown): RequisiteUserZodType[] => {
  if (Array.isArray(requisites)) return requisites;

  if (typeof requisites === 'string') {
    try {
      const parsed = JSON.parse(requisites);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

export const normalizeUserRequisites = (
  requisites: unknown = []
): RequisiteUserZodType[] => {
  const result = createDefaultRequisites();

  toRequisitesArray(requisites).forEach((requisite, index) => {
    if (!requisite) return;

    const type = requisite.title?.type;
    const fallbackType =
      REQUIRED_REQUISITE_TYPES[index] || EnumRequisitesUserType.other;
    const normalizedRequisite: RequisiteUserZodType = {
      title: {
        type: type || fallbackType
      },
      value: requisite.value ?? ''
    };

    if (index < REQUIRED_REQUISITE_TYPES.length) {
      result[index] = normalizedRequisite;
      return;
    }

    if (type) result.push(normalizedRequisite);
  });

  return result;
};

const useUsersForm = () => {
  const userStore = useUsersStore();
  const getResetForm = (): IUserForm => {
    return {
      initial: '',
      login: '',
      note: '',
      role: UserRole.admin,
      serviceNumber: '',
      image: null,
      requisites: createDefaultRequisites(),
      newPassword: null,
      passwordConfirm: null
    };
  };

  const user = ref<IUserForm>(getResetForm());
  const userErrors = ref<Partial<Record<keyof IUserForm, string>>>({});

  const errorClass = computed<TUserFormErrorClass>(() => {
    const result: TUserFormErrorClass = {};

    for (const [key, value] of Object.entries(userErrors.value)) {
      result[key] = [{ error: Boolean(value) }];
    }

    return result;
  });

  for (const key of Object.keys(user.value)) {
    watch(
      () => user.value[key],
      () => (userErrors.value[key] = null),
      { flush: 'sync' }
    );
  }

  watch(
    () => user.value.serviceNumber,
    newValue => {
      user.value.serviceNumber = newValue.replace(/\D/g, '');
    },
    {
      flush: 'post'
    }
  );

  const hashedGetUnicUserTabel = cacheedDecorator(userStore.getUnicUserTabel);

  const checkName = (): boolean => {
    if (user.value.initial.length < 2) {
      userErrors.value.initial = 'Имя не должно быть меньше 2 символов';
      return false;
    }

    return true;
  };

  const checkTabel = async (isCreate: boolean = false): Promise<boolean> => {
    if (user.value.serviceNumber.length !== 3) {
      userErrors.value.serviceNumber = 'Табель должен состоять из 3 символов';
      return false;
    }

    if (isCreate) {
      // @ts-ignore: DTO in zod-shared assumes tabel but backend expects serviceNumber now
      const isExist = await hashedGetUnicUserTabel({
        serviceNumber: user.value.serviceNumber
      } as any);

      if (isExist !== 0) {
        userErrors.value.serviceNumber = 'Табель уже существует';
        return false;
      }
    }

    return true;
  };

  const checkLogin = (): boolean => {
    if (!user.value.login) {
      userErrors.value.login = 'Логин не должен быть пустым';
      return false;
    }
    return true;
  };

  const checkRole = (): boolean => {
    if (!user.value.role) {
      userErrors.value.role = 'Необходимо выбрать должность';
      return false;
    }
    return true;
  };

  const checkNote = (): boolean => {
    if (user.value.note === undefined) {
      userErrors.value.note = 'Примечание не должно быть пустым';
      return false;
    }
    return true;
  };

  const checkPassword = (isCreate: boolean = false): boolean => {
    if (!user.value.newPassword && isCreate) {
      userErrors.value.newPassword = 'Пароль не должен быть пустым';
      return false;
    }

    if (
      user.value.newPassword !== null &&
      user.value.newPassword !== '' &&
      user.value.newPassword.length < 6
    ) {
      userErrors.value.newPassword =
        'Пароль как минимум должен состоять и 6 символов';
      return false;
    }

    if (
      user.value.newPassword &&
      user.value.newPassword !== user.value.passwordConfirm
    ) {
      userErrors.value.passwordConfirm = 'Пароли не совпадают';
      return false;
    }

    return true;
  };

  const getIsCorrectForm = async (
    isCreate: boolean = false
  ): Promise<boolean> => {
    let isCorrect = true;

    const functions: (() => boolean | Promise<boolean>)[] = [
      checkName,
      checkLogin,
      checkNote,
      checkRole,
      checkTabel.bind(null, isCreate),
      checkPassword.bind(null, isCreate)
    ];

    for await (const func of functions) {
      if (isCorrect) {
        isCorrect = await func();
      } else {
        await func();
      }
    }

    return isCorrect;
  };

  const resetErrors = () => {
    for (const key of Object.keys(userErrors.value)) {
      userErrors.value[key] = undefined;
    }
  };

  return {
    getResetForm,
    user,
    userErrors,
    errorClass,
    getIsCorrectForm,
    resetErrors,
    checkName
  };
};

export default useUsersForm;
