export const requests: Array<{ method: string; path: string }> = [];

const plcs = [
  { id: 3, name: 'Основной пресс', ip: '192.0.2.3' },
  { id: 2, name: 'Главный ПЛК', ip: '192.0.2.2' },
  { id: 1, name: 'Локальный эмулятор', ip: '192.0.2.1' }
];
const variables = [
  { id: 131, name: 'Уставка штока', plcId: 3, registerAddress: 16394 },
  {
    id: 101,
    name: 'Вход: AI4',
    plcId: 3,
    sourceInputId: 42,
    isSystem: true,
    registerAddress: 4000
  },
  {
    id: 89,
    name: 'Вход: AI4',
    plcId: 2,
    sourceInputId: 30,
    isSystem: true,
    registerAddress: 4000
  },
  {
    id: 77,
    name: 'Вход: AI4',
    plcId: 1,
    sourceInputId: 18,
    isSystem: true,
    registerAddress: 4000
  },
  { id: 61, name: 'Связь ПЛК', plcId: 3, isSystem: true, registerAddress: 0 },
  { id: 55, name: 'Свободная переменная', plcId: null, registerAddress: 10 }
];

const serverApi = {
  async get(path: string) {
    requests.push({ method: 'GET', path });
    if (path === '/plc') return structuredClone(plcs);
    if (path === '/variables') return structuredClone(variables);
    throw new Error(`Unexpected fixture request: ${path}`);
  },
  async delete(path: string) {
    requests.push({ method: 'DELETE', path });
    if (path !== '/variables/131') throw new Error('Protected fixture write');
  },
  async post() {
    throw new Error('Fixture writes are prohibited');
  },
  async put() {
    throw new Error('Fixture writes are prohibited');
  }
};

export const directServerApi = serverApi;
export const createServerApi = () => serverApi;
export default serverApi;
