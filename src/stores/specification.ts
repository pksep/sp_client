import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  GetAttributesFromIdsDto,
  ModelSpecificationAttributes
} from '@pksep/zod-shared';

export const useSpecificationStore = defineStore('specification', {
  actions: {
    async getAttributesFromIds(
      data: GetAttributesFromIdsDto
    ): Promise<ModelSpecificationAttributes> {
      const res = await Reqi(`api/specification/attributes/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    }
  }
});
