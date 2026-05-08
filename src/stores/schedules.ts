import { defineStore } from 'pinia';
import type { ISchedule } from '@/stores/interfaces/schedule';

interface SchedulesState {
  _schedules: ISchedule[];
}

export const useSchedulesStore = defineStore('schedules', {
  state: (): SchedulesState => ({
    _schedules: []
  }),

  getters: {
    allSchedules: state => state._schedules,
    getScheduleById:
      state =>
      (id: number): ISchedule | undefined =>
        state._schedules.find(schedule => schedule.id === id)
  },

  actions: {
    setSchedules(schedules: ISchedule[]): void {
      this._schedules = schedules.map(schedule => ({ ...schedule }));
    },

    upsertSchedule(schedule: ISchedule): void {
      const index = this._schedules.findIndex(item => item.id === schedule.id);

      if (index === -1) {
        this._schedules.unshift({ ...schedule });
        return;
      }

      this._schedules[index] = { ...schedule };
    },

    deleteSchedule(scheduleId: number): void {
      this._schedules = this._schedules.filter(
        schedule => schedule.id !== scheduleId
      );
    }
  }
});
