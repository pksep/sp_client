import { EnumRequisitesType } from '@pksep/zod-shared';

type Requisites = {
  title: {
    type: EnumRequisitesType;
  };
  value: string;
};

export const getEmails = (requisites: Requisites[]): string => {
  let emails: string = '';
  requisites.forEach(requisite => {
    if (requisite.value && requisite.title.type === EnumRequisitesType.email) {
      emails += requisite.value + ' ';
    }
  });

  return emails;
};

export const getPhoneNumbers = (requisites: Requisites[]): string => {
  let phoneNumbers: string = '';
  requisites.forEach(requisite => {
    if (requisite.value && requisite.title.type === EnumRequisitesType.phone) {
      phoneNumbers += requisite.value + ' ';
    }
  });

  return phoneNumbers;
};
