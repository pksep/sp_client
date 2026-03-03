interface IDeficitTableItems {
  header: {
    label: string;
    tooltip?: {
      label: string;
      position?: string;
    };
  }[];
  searchPlaceholder: string;
}
export const deficitTableItems: IDeficitTableItems = {
  header: [
    { label: 'views.deficits.designation' },
    { label: 'views.deficits.name' },
    { label: 'views.deficits.dueDate' },
    { label: 'views.deficits.plannedDeliveryDate' },
    { label: 'views.deficits.deficit' },
    {
      label: 'views.deficits.potentialStock',
      tooltip: {
        label: 'views.deficits.potentialStockTooltip',
        position: 'top-left'
      }
    },
    { label: 'views.deficits.stock' },
    { label: 'views.deficits.status' },
    {
      label: 'views.deficits.minStock',
      tooltip: {
        label: 'views.deficits.minStockTooltip',
        position: 'top-left'
      }
    },
    {
      label: 'views.deficits.recommendedStock',
      tooltip: {
        label: 'views.deficits.recommendedStockTooltip',
        position: 'top-left'
      }
    },
    { label: 'views.deficits.timeNormPerUnit' },
    {
      label: 'views.deficits.qwq',
      tooltip: {
        label: 'views.deficits.qwqTooltip',
        position: 'top-left'
      }
    },
    { label: 'views.deficits.orderedForProduction' },
    {
      label: 'views.deficits.actualStock',
      tooltip: {
        label: 'views.deficits.actualStockTooltip',
        position: 'top-right'
      }
    }
  ],
  searchPlaceholder: 'views.deficits.searchPlaceholder'
};
