import Req from '@/utils/req';
import {
  ModelTechProcess,
  UpCreateTechProcessDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useTechProcess = defineStore('techProcess', {
  actions: {
    async createTechProcess(
      data: UpCreateTechProcessDtoZodType
    ): Promise<ModelTechProcess> {
      const res = await Req(`api/tech-process/`, {
        method: 'post',
        body: data
      });

      return res;
    },
    async fetchTechProcess(id: number): Promise<ModelTechProcess> {
      const res = await Req(`api/tech-process/${id}`);

      return res;
    }
  }
});
