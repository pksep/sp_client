import { RevisionEntityTypes } from '@pksep/zod-shared';

export const revisionTableItems = {
  header: [
    {
      label: 'revision.table.factoryNumber',
      include: [RevisionEntityTypes.product]
    },
    {
      label: 'revision.table.designation',
      include: [
        RevisionEntityTypes.product,
        RevisionEntityTypes.cbed,
        RevisionEntityTypes.detal
      ]
    },
    { label: 'revision.table.name', include: [] },
    { label: 'revision.table.quantity', include: [] }
  ]
};

export const revisionHistoryTableItems = {
  header: [
    { label: 'revision.table.name' },
    { label: 'revision.historyTable.responisble' },
    { label: 'revision.historyTable.was' },
    { label: 'revision.historyTable.became' },
    { label: 'revision.historyTable.dateTime' }
  ]
};
