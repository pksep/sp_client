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
    name: 'test-cycles',
    icon: '',
    label: 'leftMenu.testCycles',
    customIcon: 'cycles'
  },
  {
    name: 'employee',
    icon: '',
    label: 'leftMenu.employees',
    customIcon: 'Users'
  },
  {
    name: 'calibration',
    icon: '',
    label: 'leftMenu.calibration',
    customIcon: 'calibration'
  },
  {
    name: 'control-valve',
    icon: '',
    label: 'leftMenu.controlValve',
    customIcon: 'controlValve'
  },
  {
    name: 'variables',
    icon: '',
    label: 'leftMenu.variables',
    customIcon: 'variables'
  }
];
