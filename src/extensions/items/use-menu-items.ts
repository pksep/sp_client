export const useMenuItems: {
  name: string;
  icon: string;
  label: string;
  accessKey?: string;
  customIcon?: string;
}[] = [
  // ─── Подменю «Основное» ───────────────────────────────────
  {
    name: '',
    icon: '',
    label: 'leftMenu.basics'
  },
  {
    name: 'main',
    icon: 'mainPage',
    label: 'leftMenu.generalPage',
    accessKey: 'baseProduct'
  },

  // ─── Подменю «Настройки» ──────────────────────────────────
  {
    name: '',
    icon: '',
    label: 'leftMenu.settings'
  },
  {
    name: 'operations',
    icon: '',
    label: 'leftMenu.actions',
    customIcon: 'operation'
  },
  {
    name: 'cycles',
    icon: '',
    label: 'leftMenu.cycles',
    customIcon: 'cycles'
  },
  {
    name: 'employee',
    icon: '',
    label: 'leftMenu.employees',
    customIcon: 'Users'
  }
];
