import { Reactive } from 'vue';

export interface IOptionsUseActionTable {
  loader?: Reactive<boolean>;
  dateRange?: {
    start: Date;
    end: Date;
  };
}
