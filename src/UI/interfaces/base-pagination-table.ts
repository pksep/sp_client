export interface IUnmountPagination {
  page: number;
  searchString: string;
  listCbed: string;
  listDetal: string;
}

type listItem = {
  id: number;
  name: string;
  designation: string;
  quantity: number;
  units: number;
};

export interface IBasePaginationTableProps {
  title?: string;
  light?: boolean;
  type: string;
  width?: string;
  itemsLength?: number;
  isShowResponsibleFilter?: boolean;
  totalItemsCount?: number;
  withOperationsItemsCount?: number;
  listCbed?: listItem[];
  listDetal?: listItem[];
  placeholder?: string;
  loader?: boolean;
}
