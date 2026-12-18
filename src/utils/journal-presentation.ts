import type {
  IProductionJournalRecord,
  IWorkModeSession,
  ProductionJournalMode
} from '@/api/journals';

export function reportUserName(
  user?: { initial?: string | null; login?: string } | null
): string {
  const fullName = user?.initial?.trim() ?? '';
  const [surname, ...givenNames] = fullName.split(/\s+/);

  if (
    !surname ||
    [surname, ...givenNames].every(word =>
      /^(администратор|оператор|admin|operator)$/i.test(word)
    )
  ) {
    return user?.login?.trim() ?? '';
  }

  return surnameWithInitials(fullName);
}

export function surnameWithInitials(fullName: string): string {
  const [surname, ...givenNames] = fullName.trim().split(/\s+/);
  const initials = givenNames
    .flatMap(part => part.split('.'))
    .filter(Boolean)
    .map(part => part[0].toLocaleUpperCase('ru') + '.');

  return [surname, initials.join('')].filter(Boolean).join(' ');
}

export interface JournalPresentationContext {
  sessions?: readonly IWorkModeSession[];
  events?: readonly IProductionJournalRecord[];
  cycleStarts?: ReadonlyMap<unknown, IProductionJournalRecord>;
}

const EVENT_LABELS: Record<string, string> = {
  variable_change: 'Изменение параметра',
  cycle_start: 'Запуск',
  cycle_stop: 'Остановка',
  cycle_timeout_branch: 'Переход по времени',
  cycle_pause: 'Пауза',
  cycle_resume: 'Продолжение',
  cycle_complete: 'Завершение',
  operation_start: 'Запуск действия',
  operation_stop: 'Остановка действия',
  operation_complete: 'Завершение действия',
  operation_error: 'Ошибка действия',
  mode_enter: 'Вход в режим',
  mode_exit: 'Выход из режима',
  mode_change: 'Изменение режима работы',
  manual_action: 'Команда оператора'
};

export const MODE_LABELS: Record<ProductionJournalMode, string> = {
  auto: 'Автоматический',
  manual: 'Ручной'
};

export const getEventType = (record: IProductionJournalRecord): string => {
  const type = record.details?.eventType;

  if (typeof type === 'string' && type) return type;

  if (
    record.journal === 'manual' &&
    (record.details?.toggleId ||
      record.details?.buttonId ||
      typeof record.details?.enabled === 'boolean' ||
      /^(?:Переключ[её]н тумблер|Тумблер|Нажата кнопка)/i.test(record.action))
  ) {
    return 'manual_action';
  }

  if (record.details?.variableId && record.details?.value !== undefined) {
    return 'variable_change';
  }

  return '';
};

const getName = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

export function describeJournalError(message: string, action = ''): string {
  if (!message && /аварийно остановлен/i.test(action))
    return 'Причина аварийного останова в исходной записи не указана.';

  return message.replace(
    /(^|: )Req timed out(?:; err: Timeout)?$/i,
    '$1контроллер не прислал ответ на запрос Modbus в отведённое время (Req timed out)'
  );
}

export function emergencyDescription(
  record: Pick<IProductionJournalRecord, 'action' | 'details'>
): string {
  const error = getName(record.details?.error);
  const source = record.details?.source;
  const origin =
    source === 'physical_panel'
      ? 'С пульта'
      : source === 'screen'
        ? 'С экрана'
        : '';
  const address = record.details?.registerAddress;
  return [
    record.action,
    getName(record.details?.controlLabel) ?? getName(record.details?.buttonLabel),
    describeJournalError(error ?? '', origin ? '' : record.action),
    origin,
    address != null && `Регистр ${address}`
  ]
    .filter(Boolean)
    .join('. ');
}

const isLegacyStoppedCycle = (record: IProductionJournalRecord): boolean =>
  getEventType(record) === 'cycle_stop' &&
  !record.success &&
  !record.details?.error &&
  /остановлен/i.test(record.action);

export const getEventLabel = (record: IProductionJournalRecord): string => {
  if (record.isEmergency) return 'Авария';
  if (isLegacyStoppedCycle(record)) return 'Прерывание выполнения';

  return EVENT_LABELS[getEventType(record)] ?? 'Производственное событие';
};

export const getCycleName = (
  record: IProductionJournalRecord,
  context: JournalPresentationContext = {}
): string | null => {
  const savedName = record.details?.cycleName;
  if (typeof savedName === 'string' && savedName.trim()) {
    return savedName.trim();
  }

  const cycleId = record.details?.cycleId;
  if (!cycleId) return null;

  const sessionRun = context.sessions
    ?.flatMap(session => session.chartRuns ?? [])
    .find(run => run.cycleId === cycleId);
  if (sessionRun?.cycleName) return sessionRun.cycleName;

  const relatedStart = context.cycleStarts?.get(cycleId) ?? context.events?.find(
    event =>
      event.details?.cycleId === cycleId &&
      getEventType(event) === 'cycle_start'
  );
  const startAction = relatedStart?.action.match(/^Запущен цикл (.+)$/i);

  if (startAction?.[1]) return startAction[1].trim();

  const stoppedAction = record.action.match(/^Цикл (.+) остановлен$/i);
  if (stoppedAction?.[1] && stoppedAction[1] !== 'аварийно') {
    return stoppedAction[1].trim();
  }

  return null;
};

export const getEventDescription = (
  record: IProductionJournalRecord,
  context: JournalPresentationContext = {}
): string => {
  const cycleName = getCycleName(record, context);
  const eventType = getEventType(record);

  if (record.isEmergency) return emergencyDescription(record);
  if (isLegacyStoppedCycle(record)) {
    return cycleName
      ? `Выполнение цикла «${cycleName}» прервано командой СТОП`
      : 'Выполнение цикла прервано командой СТОП';
  }
  if (eventType === 'cycle_stop' && record.success) {
    return cycleName
      ? `Цикл «${cycleName}» остановлен оператором`
      : 'Цикл остановлен оператором';
  }

  if (
    eventType === 'manual_action' &&
    (record.details?.toggleId ||
      record.details?.buttonId ||
      typeof record.details?.enabled === 'boolean' ||
      /тумблер|кнопк/i.test(record.action))
  ) {
    const details = record.details ?? {};
    const label = getName(details.buttonLabel) ?? getName(details.controlLabel);
    const isToggle =
      details.toggleId ||
      typeof details.enabled === 'boolean' ||
      /тумблер/i.test(record.action);
    const action = isToggle ? 'Переключён тумблер' : 'Нажата кнопка';
    const name = label ? ` «${label}»` : ' ручного режима';
    const state =
      typeof details.enabled === 'boolean'
        ? `: ${details.enabled ? 'включён' : 'выключен'}`
        : '';
    const error = getName(details.error);

    return `${action}${name}${state}${error ? `: ${error}` : ''}`;
  }

  const error = record.details?.error;
  if (typeof error === 'string' && error.trim()) {
    return `${record.action}: ${describeJournalError(error)}`;
  }

  return record.action;
};

export const getEventResult = (
  record: IProductionJournalRecord
): { label: string; badgeType: 'green' | 'orange' | 'red' } => {
  if (record.isEmergency) return { label: 'Авария', badgeType: 'red' };

  if (
    isLegacyStoppedCycle(record) ||
    (record.success &&
      ['cycle_stop', 'operation_stop'].includes(getEventType(record)))
  ) {
    return { label: 'Остановлено', badgeType: 'orange' };
  }

  return record.success
    ? { label: 'Успешно', badgeType: 'green' }
    : { label: 'Ошибка', badgeType: 'red' };
};

export const getEventSource = (record: IProductionJournalRecord): string => {
  if (record.isEmergency) {
    if (record.details?.source === 'physical_panel') return 'Пульт';
    if (
      record.details?.source === 'screen' ||
      getEventType(record) === 'manual_action'
    )
      return 'Пользователь';
    return 'Процесс';
  }

  const operatorEvents = [
    'mode_enter',
    'mode_exit',
    'mode_change',
    'manual_action',
    'cycle_start',
    'cycle_stop',
    'cycle_pause',
    'cycle_resume'
  ];

  return operatorEvents.includes(getEventType(record)) &&
    !isLegacyStoppedCycle(record)
    ? 'Пользователь'
    : 'Процесс';
};

export const getObjectLabel = (
  record: IProductionJournalRecord,
  context: JournalPresentationContext = {}
): string => {
  const details = record.details;

  if (!details) return '-';

  if (getEventType(record) === 'manual_action') {
    const configurationName = getName(details.configurationName);
    const blockName = getName(details.blockName);
    const names = [
      configurationName ? `Панель «${configurationName}»` : '',
      blockName ? `Блок «${blockName}»` : ''
    ].filter(Boolean);

    if (names.length) return names.join(' / ');
    if (details.blockId) return 'Блок ручного режима';
  }
  if (details.variableId) {
    return details.variableName
      ? `Параметр «${details.variableName}»`
      : `Параметр #${details.variableId}`;
  }
  if (details.operationId) {
    return details.operationName
      ? `Действие «${details.operationName}»`
      : `Действие #${details.operationId}`;
  }
  if (details.cycleId) {
    const cycleName = getCycleName(record, context);

    return cycleName ? `Цикл «${cycleName}»` : `Цикл #${details.cycleId}`;
  }
  if (details.blockId) {
    return details.blockName
      ? `Блок «${details.blockName}»`
      : 'Блок ручного режима';
  }
  if (getEventType(record) === 'mode_change') return 'Режим работы';
  if (['mode_enter', 'mode_exit'].includes(getEventType(record))) {
    return `${formatValue(details.workMode)} режим`;
  }
  if (record.action.toLowerCase().includes('поддержания давления')) {
    return 'Поддержание давления';
  }

  return '-';
};

export const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (value === true) return 'Включено';
  if (value === false) return 'Выключено';
  if (value === 'manual') return MODE_LABELS.manual;
  if (value === 'auto') return MODE_LABELS.auto;
  if (value === 'running') return 'В работе';
  if (value === 'paused') return 'На паузе';
  if (value === 'stopped') return 'Остановлен';
  if (value === 'completed') return 'Завершён';
  if (value === 'error') return 'Ошибка';

  return String(value);
};

export const getPreviousValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return '-';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.previousWorkMode);
  }

  for (const key of ['previousValue', 'oldValue', 'previous_value']) {
    if (details[key] !== undefined && details[key] !== null) {
      return formatValue(details[key]);
    }
  }

  if (details.previousStatus !== undefined) {
    return formatValue(details.previousStatus);
  }

  if (
    getEventType(record) === 'variable_change' ||
    (getEventType(record) === 'manual_action' &&
      (details.variableId || details.enabled !== undefined))
  ) {
    return 'Не записано';
  }

  const transitions: Record<string, string> = {
    mode_enter: 'Закрыт',
    mode_exit: 'Открыт',
    cycle_start: 'Не запущен',
    cycle_resume: 'На паузе',
    cycle_pause: 'В работе',
    cycle_stop: 'В работе',
    cycle_complete: 'В работе',
    operation_start: 'Не выполняется',
    operation_complete: 'В работе',
    operation_stop: 'В работе',
    operation_error: 'В работе'
  };

  return transitions[getEventType(record)] ?? '-';
};

export const getNewValue = (record: IProductionJournalRecord): string => {
  const details = record.details;

  if (!details) return '-';
  if (getEventType(record) === 'mode_change') {
    return formatValue(details.workMode);
  }
  if (details.newValue !== undefined) return formatValue(details.newValue);
  if (details.value !== undefined) return formatValue(details.value);

  if (getEventType(record) === 'manual_action' && 'enabled' in details) {
    return formatValue(details.enabled);
  }

  if (record.isEmergency && details.newStatus == null) return 'Авария';
  if (details.newStatus !== undefined) {
    return formatValue(details.newStatus);
  }

  const transitions: Record<string, string> = {
    mode_enter: 'Открыт',
    mode_exit: 'Закрыт',
    cycle_start: 'В работе',
    cycle_resume: 'В работе',
    cycle_pause: 'На паузе',
    cycle_stop:
      record.success || isLegacyStoppedCycle(record) ? 'Остановлен' : 'Ошибка',
    cycle_complete: 'Завершён',
    operation_start: 'В работе',
    operation_complete: 'Выполнено',
    operation_stop: 'Остановлено',
    operation_error: 'Ошибка'
  };

  return transitions[getEventType(record)] ?? '-';
};
