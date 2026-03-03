import { TableHeaderItem } from '@/utils/types/types';

export const resultWorkItems: {
  header: TableHeaderItem[];
  subHeader: TableHeaderItem[];
} = {
  header: [
    { label: 'tabelNumber', rowspan: 2 },
    {
      label: 'employee',
      rowspan: 2
    },
    { label: 'date', rowspan: 2 },
    { label: 'operation', rowspan: 2 },

    { label: 'essence', colspan: 5 },
    { label: 'timeInMark', rowspan: 2 },
    { label: 'oneItem', colspan: 3 },
    { label: 'party', colspan: 3 },
    { label: 'allTime', rowspan: 2 }
  ],
  subHeader: [
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' },
    { label: 'quantity' },
    {
      label: 'preTime',
      tooltip: {
        label: 'preTimeFull',
        position: 'top-left'
      }
    },
    {
      label: 'auxTime',
      tooltip: {
        label: 'auxTimeFull',
        position: 'top-left'
      }
    },
    {
      label: 'machTime',
      tooltip: {
        label: 'machTimeFull',
        position: 'bottom-right'
      }
    },
    {
      label: 'preTime',
      tooltip: {
        label: 'preTimeFull',
        position: 'bottom-right'
      }
    },
    {
      label: 'auxTime',

      tooltip: {
        label: 'auxTimeFull',
        position: 'bottom-right'
      }
    },

    {
      label: 'machTime',
      tooltip: {
        label: 'machTimeFull',
        position: 'bottom-right'
      }
    }
  ]
};
