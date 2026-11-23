import { v4 } from 'uuid';

// Каждый документ получает свой ID, даже если браузер дублирует вкладку.
export const workModeTabId = v4();
