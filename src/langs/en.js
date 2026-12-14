import { MonthEnum, RecourcesEntityEnum } from '@/utils/enums';
import {
  ActionEntityTypes,
  EntityTypes,
  EnumRequisitesUserType,
  StatusStockOrderEnum,
  statusWorkingsDeficit,
  EnumSubdivision,
  StockOrderType
} from '@pksep/zod-shared';

export default {
  views: {
    settings: {
      unitsOfMeasurement: 'Units of measurement',
      technologicalProcessOperations: 'Process operations',
      priceHors: 'Cost per man-hour',
      uthetWorkTime: 'Work time tracking'
    },
    profile: 'My Profile',
    deficits: {
      designation: 'Designation',
      name: 'Name',
      dueDate: 'Due Date',
      plannedDeliveryDate: 'Planned Delivery Date',
      deficit: 'Deficit',
      searchPlaceholder: 'Search by order number, article, or name',
      potentialStock: 'Potential for Order Warehouse',
      stock: 'Stock',
      status: 'Status',
      qwq: 'Own',
      minStock: 'Min. Stock',
      recommendedStock: 'Recommended Stock',
      timeNormPerUnit: 'Time Norm per Unit',
      orderedForProduction: 'Ordered for Production',
      actualStock: 'Actual Stock'
    }
  },
  userMenu: {
    profile: 'Profile',
    qrAuth: 'QR Authorization',
    theme: 'Dark Theme',
    options: 'Settings',
    help: 'Help',
    exit: 'Exit'
  },
  revision: {
    quantityShort: 'Quantity:',
    title: 'Warehouse revision',
    message:
      'To apply changes, enter the required quantity in the "Actual" column and press "Enter"',
    cbedTableTitle: '(CB Type)',
    detalTableTitle: '(D Type)',
    table: {
      quantity: 'Quantity',
      type: 'Type',
      search: 'Search by designation, name, and number',
      searchNotProduct: 'Search by designation and name',
      searchMaterial: 'Search by name',
      factoryNumber: 'Factory number',
      designation: 'Designation',
      name: 'Name',
      current: 'Current',
      actual: 'Actual'
    },
    dialog: {
      title: 'Change quantity',
      subtitle: 'Change quantity to'
    },
    historyTable: {
      title: 'History of changes',
      responisble: 'Responsible',
      was: 'Was',
      search: 'Search by name',
      became: 'Became',
      dateTime: 'Date and time'
    }
  },
  creator: {
    informationButton: {
      techProcess: 'Process',
      costPrice: 'Cost price',
      changeHistory: 'Change history',
      accessory: 'Accessory',
      publication: 'Publication'
    }
  },
  roles: {
    title: {
      base: 'Bases',
      production: 'Production',
      storage: 'Warehouse',
      others: 'Other',
      settings: 'Settings'
    }
  },
  sclad: {
    deficit: 'Product deficit',
    assemblies: 'Assembly deficit',
    partsDeficit: 'Part deficit',
    balances: 'Product, assemblies, and parts balances',
    revision: 'Revision',
    movement: 'Movement of products, assemblies, parts',
    materialdeficit: 'Material deficit',
    balancesInStock: 'Material balances in stock',
    suppliers: 'Ordered from suppliers',
    transit: 'Ordered / in transit',
    shipped: 'Shipped orders',
    metalworking: 'Warehouse order for metalworking',
    stockOrder: 'Warehouse order for assembly',
    consumption: 'Average consumption / total consumption',
    racks: 'Shelves',
    warehouse: 'Incoming to warehouse from suppliers and production',
    consumptionFromWarehouse: 'Consumption from warehouse',
    office: 'Movement: warehouse / production / office',
    wasteWarehouse: 'Waste warehouse',
    shipmentTasks: 'Shipment tasks',
    shortageOnPlan: 'Material deficit on plan (metalworking)',
    deficitPerPlan: 'Material deficit on plan (assembly)',
    profileCutting: 'Profile/round cutting',
    sheetCutting: 'Sheet cutting',
    assemblyMetalworking: 'Metalworking assembly',
    kittingPerPlan: 'Assembly kits on plan',
    kittingToPlan: 'Part kits on plan',
    sets: 'Assembled sets',
    productWarehouse: 'Product warehouse',
    materialsWarehouse: 'Materials warehouse',
    planRequirements: 'Plan requirements',
    metalworkingEquipment: 'Metalworking equipment',
    assemblyAndProduct: 'Assembly and product kits',
    onlineBoard: 'Online board',
    onlineBoardProduction: 'Production online board'
  },
  settings: {
    staff: 'Staff',
    measurement: 'Units of measurement',
    blanks: 'Material bases. materials for blanks',
    purchased: 'Material base. purchased parts',
    consumables: 'Material bases. consumables',
    processOperations: 'Process operations',
    equipment: 'Tool and fixture base',
    equipmentBase: 'Equipment base',
    nonProduction: 'Non-production equipment and inventory base',
    shortage: 'Warehouse deficit',
    workingTime: 'Work time tracking',
    roles: 'User roles',
    positions: 'Employee positions',
    hourlyRate: 'Man-hour cost',
    settings: 'Database, settings, and action history',
    action: 'Action history'
  },
  leftMenu: {
    generalPage: 'Home',
    products: 'NPO Products',
    results: 'Work results',
    tasks: 'Tasks',
    unitDatabase: 'Assembly unit base',
    partsDatabase: 'Parts base',
    material: 'Materials base',
    equipment: 'Tools and fixtures base',
    base: 'Equipment base',
    machinery: 'Equipment and inventory base',
    supplier: 'Suppliers base',
    buyer: 'Buyers base',
    file: 'Files base',
    issueShipments: 'Shipment tasks',
    warehouse: 'Warehouse',
    production: 'Production',
    actions: 'Actions',
    scrap: 'Scrap',
    waste: 'Waste',
    writeOff: 'Write-off',
    reports: 'Reports',
    reclamation: 'Reclamation',
    archive: 'Archive',
    contacts: 'Contacts base',
    companies: 'Companies base',
    basics: 'Basics',
    bases: 'Bases',
    other: 'Other',
    settings: 'Settings',
    testCycles: 'Test cycles',
    cycles: 'Cycles',
    sensors: 'Sensors',
    employees: 'Employees',
    controlValve: 'Control Valve',
    variables: 'Variables'
  },
  production: {
    metalworking: 'Metalworking',
    assembly: 'Assembly'
  },
  workType: {
    objectives: 'Objectives',
    tasksForMe: 'Tasks for me',
    tasksFromMe: 'Tasks from me',
    followUp: 'Follow-up',
    companyWideTasks: 'Company-wide tasks'
  },
  workStatus: {
    data: 'Task date',
    daysLeft: 'Days left',
    Source: 'Source',
    Controller: 'Controller',
    Note: 'Note',
    ExecuteTo: 'Execute by',
    Status: 'Status'
  },
  typeUnits: {
    'technical units': 'Technical units',
    'economic units': 'Economic units',
    'volume units': 'Volume units',
    'area units': 'Area units',
    'time units': 'Time units',
    'length units (length l width a height b)':
      'Length units (Length L Width A Height B)',
    'mass units': 'Mass units',
    'quantitative units': 'Quantitative units'
  },
  unitDefignation: {
    m2: 'm2',
    d: 'd',
    m: 'm',
    mm: 'mm',
    kg: 'kg',
    'kg/m3': 'kg/m3',
    pcs: 'pcs',
    l: 'l',
    m3: 'm3',
    'square meter': 'Square meter',
    day: 'Day',
    meter: 'Meter',
    millimeter: 'Millimeter',
    kilogram: 'Kilogram',
    'kg per cubic meter': 'Kilogram per cubic meter',
    piece: 'Piece',
    liter: 'Liter',
    'cubic meter': 'Cubic meter',
    'full record': 'Full record',
    'short record': 'Short record'
  },
  entityNames: {
    all: 'All',
    [ActionEntityTypes.product]: 'Product',
    [ActionEntityTypes.cbed]: 'Cbed',
    [ActionEntityTypes.rack]: 'Rack',
    [ActionEntityTypes.tools]: 'Tools',
    [ActionEntityTypes.shcomplit]: 'Shipment to buyer',
    [ActionEntityTypes.detal]: 'Part',
    [ActionEntityTypes.equipment]: 'Equipment',
    [ActionEntityTypes.provider]: 'Supplier',
    [ActionEntityTypes.document]: 'Document',
    [ActionEntityTypes.material]: 'Material',
    [ActionEntityTypes.instrument]: 'Instrument',
    [ActionEntityTypes.tech_process]: 'Technical process',
    [ActionEntityTypes.buyer]: 'Buyer',
    [ActionEntityTypes.inventary]: 'Inventory',
    [ActionEntityTypes.shipment]: 'Shipment task',
    [ActionEntityTypes.metaloworking]: 'Metalworking',
    [ActionEntityTypes.ass]: 'Assembly',
    [ActionEntityTypes.assembly_kit]: 'Assembly kit',
    [ActionEntityTypes.stock_order]: 'Warehouse order',
    [ActionEntityTypes.stock_order_item]: 'Warehouse order item',
    [ActionEntityTypes.operation]: 'Operation',
    [ActionEntityTypes.mark]: 'Execution mark',
    [ActionEntityTypes.user]: 'User',
    [ActionEntityTypes.role]: 'Role',
    [ActionEntityTypes.issue]: 'Task',
    [ActionEntityTypes.movement_object]: 'Movement object',
    [ActionEntityTypes.waybill]: 'Warehouse receipt',
    [ActionEntityTypes.deliveries]: 'Deliveries',
    [ActionEntityTypes.production_task]: 'Production task',
    [ActionEntityTypes.type_operation]: 'Operation type',
    [ActionEntityTypes.contact]: 'Contact',
    [ActionEntityTypes.company]: 'Company',
    [ActionEntityTypes.revision]: 'Revision'
  },
  operation: {
    number: '№',
    image: 'Изображение',
    designation: 'Обозначение',
    name: 'Наименование',
    count: 'Кол-во, шт',
    dateUrgency: 'Дата по срочности',
    dateShipment: 'Дата плановой отгрузки',
    parametrs: 'Параметры заготовки',
    workpiece: 'Заготовка',
    operations: 'Операции',
    prevOperation: 'Предыдущая операция',
    status: 'Статус',
    complited: 'Сделано, шт',
    remaining: 'Осталось, шт',
    standartTime: 'Норма времени',
    dataExecution: 'Дата исполнения',
    executer: 'Исполнитель',
    worked: 'Отработано, шт',
    nextOperation: 'Следущая операция'
  },
  entityTypes: {
    [EntityTypes.product]: 'Products',
    [EntityTypes.cbed]: 'Assemblies',
    [EntityTypes.detal]: 'Parts',
    [EntityTypes.material]: 'Materials'
  },
  revisionEntityTypes: {
    product: 'Products',
    cbed: 'Assemblies',
    detal: 'Details',
    material: 'Materials',
    instrument: 'Instruments',
    equipment: 'Equipments',
    inventary: 'Inventaries'
  },
  staff: {
    table: {
      headers: {
        tabel: 'Employee number',
        jobTitle: 'Position',
        fullName: 'Full name'
      }
    },
    requisites: {
      [EnumRequisitesUserType.addres]: 'Permanent address',
      // function translit works only in lowercase
      [EnumRequisitesUserType.adressProps.toLowerCase()]:
        'Address by registration',
      [EnumRequisitesUserType.email]: 'Email',
      [EnumRequisitesUserType.phone]: 'Phone',
      [EnumRequisitesUserType.telegram]: 'Telegram',
      [EnumRequisitesUserType.other]: 'Other'
    }
  },
  dialogButtons: {
    approve: 'Yes',
    exit: 'No'
  },
  technologicalProcessOperations: {
    table: {
      headers: {
        nameOperation: 'Operation name',
        accounting: 'Employee production time tracking in man-hours',
        others: 'Other parameters',
        preparatory: 'Preparatory',
        auxiliary: 'Auxiliary',
        main: 'Main',
        CHPU: 'With CHPU',
        cutCicrle: 'Profile/round cutting',
        cutList: 'Sheet cutting',
        responsible: 'Responsible persons',
        usedInSections: 'Used in sections',
        metalworking: 'Metalworking',
        assembly: 'Assembly',
        stock: 'Warehouse'
      }
    }
  },
  uthetWorkTime: {
    table: {
      headers: {
        mounth: 'Month',
        countWorkDay: 'Number of working days',
        workHours: 'Working hours'
      }
    }
  },
  months: {
    [MonthEnum.january]: 'January',
    [MonthEnum.february]: 'February',
    [MonthEnum.march]: 'March',
    [MonthEnum.april]: 'April',
    [MonthEnum.may]: 'May',
    [MonthEnum.june]: 'June',
    [MonthEnum.july]: 'July',
    [MonthEnum.august]: 'August',
    [MonthEnum.september]: 'September',
    [MonthEnum.october]: 'October',
    [MonthEnum.november]: 'November',
    [MonthEnum.december]: 'December'
  },
  orderFilter: {
    title: 'Order filter',
    chips: {
      shipment: 'Shipment tasks',
      storage: 'Warehouse orders'
    },
    table: {
      headers: {
        order: 'Buyer order from shipment tasks',
        storage: 'Warehouse order',
        urgentDate: 'Urgent date',
        planeDate: 'Planned shipment date'
      },
      placeholder: {
        search: 'Search by order number'
      }
    },
    tooltip: {
      resetLabel: 'First, you need to select an item',
      table: {
        headers: {
          product: 'Product',
          buyer: 'Buyer'
        }
      }
    }
  },
  comingToSclad: {
    filters: {
      provider: 'Provider'
    },
    table: {
      headers: {
        numberWaybill: '№ Waybill',
        dateArrival: 'Arrival date',
        numberOrder: '№ Order',
        provider: 'Provider',
        cause: 'Cause',
        sum: 'Sum,rub'
      },
      search: {
        placeholder: 'Search by designation or name'
      },

      tooltips: {
        popover: 'Note',
        count: 'Count',
        note: 'Note',
        table: {
          headers: {
            designation: 'Designation',
            name: 'Name',
            um: 'UM',
            count: 'Count',
            note: 'Note',
            type: 'Type',
            sum: 'Sum',
            totalSum: 'Total sum'
          }
        }
      },

      providers: {
        metalloworking: 'Metalloworking',
        assembly: 'Assembly',
        warehouse: 'Warehouse',
        company: 'Company'
      },

      popover: {
        note: 'Note'
      }
    },
    buttons: {
      print: 'Print',
      parish: 'Create a parish'
    }
  },
  orderToWay: {
    table: {
      headers: {
        number: '№ Order',
        dataCreate: 'creation date',
        provider: 'Provider',
        nameProveder: 'Name provider',
        numberWaybillAndDate: '№ Waybill and date',
        sum: 'Sum, rub'
      },
      search: {
        placeholder: 'Search by order number, name or designation of entity'
      },
      body: {
        names: {
          metalloworking: 'Metallowirking',
          assembly: 'Assembly'
        },
        providerType: {
          [StockOrderType.metall]: 'Metalloworking',
          [StockOrderType.ass]: 'Assembly'
        }
      },
      tooltip: {
        table: {
          headers: {
            designation: 'Designation',
            name: 'Name',
            um: 'UM',
            count: 'Count',
            note: 'Note',
            sum: 'Sum',
            totalSum: 'Total sum'
          }
        }
      }
    }
  },
  entityType: {
    [EntityTypes.cbed]: 'Assembly',
    [EntityTypes.detal]: 'Detal',
    [EntityTypes.material]: 'Material',
    [EntityTypes.product]: 'Product'
  },
  stockOrder: {
    complectTable: {
      headers: {
        number: '№ order',
        designation: 'Designation',
        name: 'Name',
        status: 'Status',
        numberInOrder: 'Number in task',
        numberDone: 'Number of done'
      },
      selectDiabled: 'This item is already archived'
    },
    status: {
      [StatusStockOrderEnum.ready]: 'Ready',
      [StatusStockOrderEnum.ordered]: 'Ordered',
      [StatusStockOrderEnum.archive]: 'In archive'
    }
  },
  orderList: {
    title: 'Order list',
    table: {
      headers: {
        number: '№ Order',
        dateOrder: 'Order date',
        dateUrgency: 'Date by urgency',
        datePlane: 'Scheduled shipment date',
        countProduct: 'Number of items per order',
        countTask: 'Number per order',
        deficit: 'Deficit per order',
        arrivedOnOrder: 'Arrived on order',
        pz: 'made in PZ',
        dateCreate: 'Create date',
        countDelivery: 'Quantity of materials to order',
        shippedDelivery: 'Arrived as per order',
        provider: 'Provider'
      }
    },
    info: {
      cbed: 'For assembly',
      detal: 'For detal',
      product: 'For product',
      material: 'For material',
      designation: 'Designation',
      demandByStorageOrder: 'Storage order demand',
      quantityInStock: 'Quantity in storage',
      quantityInKit: 'In kit',
      freeQuantity: 'Free Quantity'
    },
    blockTitle: {
      customerOrder: 'Customer order',
      storageOrder: 'Storage order',
      productionTasks: 'Production tasks',
      deliveries: 'Deliveries'
    },
    totals: {
      total: 'Total',
      totalByOrders: 'Total by orders',
      remaining: 'Remaining to do',
      onTheWay: 'On the way'
    },

    empty: {
      order: 'no orders',
      tasks: 'no production tasks',
      delivery: 'no deliveries'
    }
  },
  deficit: {
    detal: {
      filters: {
        titles: {
          status: 'Status',
          deficit: 'Deficit'
        }
      },
      table: {
        headers: {
          designation: 'Designation',
          name: 'Name',
          dateUrgency: 'Date by urgency',
          datePlane: 'Sheduled shipment date',
          deficit: 'Deficit',
          orderDemand: 'warehouse order demand',
          balance: 'Balance',
          takingIntoAccountCbedAndProduct:
            'Taking into account the receipt of assembly and product',
          status: 'Status',
          minBalance: 'Min balance',
          recommendedBalance: 'recommended balance',
          CNC: 'CNC',
          standartTimePerUnit: 'Standard time per unit',
          count: 'My quantity',
          orderFromProduction: 'Order from production',
          deficitTakingIntoAccount: 'Deficit takin into account',
          realBalance:
            'Actual balance taking into account planned shipments and planned production'
        },
        search: {
          placeholder: 'Search by article or name'
        },
        cnc: {
          yes: 'Yes',
          no: 'No'
        },
        actions: {
          order: 'Order',
          note: 'Note',
          techProcess: 'Technical process'
        },
        tooltip: {
          orderDemand: 'warehouse order demand',
          minBalance: 'minimum balance',
          recommendedBalance: 'recommended balance',
          count: 'Quantity (def.=recommended quantity)',
          realBalance:
            'Actual balance taking into account planned shipments and planned production',
          orderNote: 'Order, note, etc.'
        },
        status: {
          [statusWorkingsDeficit.notOrder]: 'Not ordered',
          [statusWorkingsDeficit.order]: 'Ordered'
        }
      },
      buttons: {
        putIntoProduction: 'Put into production'
      }
    },
    izd: {
      filters: {
        titles: {
          status: 'Status',
          deficit: 'Deficit'
        }
      },
      table: {
        headers: {
          designation: 'Designation',
          article: 'Article',
          name: 'Name',
          dateUrgency: 'Date by urgency',
          datePlane: 'Sheduled shipment date',
          deficit: 'Deficit',
          orderDemand: 'Customer order demand',
          balance: 'Balance',
          status: 'Status',
          minBalance: 'Min. balance',
          recommendedBalance: 'Rec. balance',
          standartTimePerUnit: 'Time standart per unit',
          count: 'My Quantity',
          orderFromProduction: 'Order from production',
          realBalance:
            'Actual balance taking into account planned shipments and planned production'
        },
        search: {
          placeholder: 'Search by article or name'
        },
        tooltip: {
          orderDemand: 'Customer order demand',
          minBalance: 'Minimum balance',
          recommendedBalance: 'Recommended balance',
          count: 'Quantity (def.=recommended quantity)',
          realBalance:
            'Actual balance taking into account planned shipments and planned production',
          orderNote: 'Order, note'
        },
        actions: {
          order: 'Order',
          note: 'Note'
        },

        status: {
          [statusWorkingsDeficit.notOrder]: 'Not ordered',
          [statusWorkingsDeficit.order]: 'ordered'
        }
      }
    }
  },
  startProduction: {
    title: 'Put into productin',
    table: {
      headers: {
        type: 'Type',
        designation: 'Designation',
        name: 'Name',
        quantityByCustomerOrders: 'Quantity by customer orders',
        recommendationForOrdering: 'Recommendation for ordering',
        myQuantity: 'My quantity'
      },
      placeholder: 'Search by number order',
      types: {
        [EntityTypes.cbed]: 'Assembly',
        [EntityTypes.detal]: 'Detal',
        [EntityTypes.product]: 'Product'
      }
    },
    blockTitle: {
      complectation: 'Complectation',
      description: 'Description/Designation'
    },
    buttons: {
      cancel: 'Cancel',
      intoProduction: 'Into production'
    }
  },
  functions: {
    copyToClipboard: {
      element: 'Element',
      message: 'was copied',
      error: 'Error whyile copying'
    }
  },
  orderComplit: {
    table: {
      headers: {
        dateShipment: 'Actual shipment date',
        numberShipment: 'Shipment number',
        buyer: 'Buyer',
        numberOrder: 'Order number and date',
        article: 'Article',
        name: 'Product name'
      },
      search: {
        placeholder: 'Search by order number and name'
      },
      tooltip: {
        note: 'Note',
        complectation: 'Completions'
      },
      popover: {
        note: 'Note',
        complectation: 'Completions'
      }
    }
  },
  recources: {
    [RecourcesEntityEnum.mat]: 'Material',
    [RecourcesEntityEnum.material]: 'Material',
    [RecourcesEntityEnum.instrument]: 'Tool',
    [RecourcesEntityEnum.inventary]: 'Inventary',
    [RecourcesEntityEnum.equipment]: 'Equipment'
  },
  userBlock: {
    subdivision: {
      [EnumSubdivision.Metaloworking]: 'Metalloworking',
      [EnumSubdivision.Assemble]: 'Assembly',
      [EnumSubdivision.Sclad]: 'Sclad'
    }
  }
};
