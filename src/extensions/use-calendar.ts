import { ref } from 'vue';
import { isDate } from 'lodash';
import type { IRangeForDatePicker } from '@pksep/yui';

const useCalendar = (
  options: {
    defaultRange?: IRangeForDatePicker;
    defaultDate?: Date;
  } = {}
) => {
  const date = ref<Date | null>(options.defaultDate);
  const range = ref<IRangeForDatePicker>(
    options.defaultRange || {
      end: null,
      start: null
    }
  );

  const handleChange = (value: IRangeForDatePicker | Date | null): void => {
    if (value !== null) {
      if (typeof value === 'object' && 'start' in value && 'end' in value) {
        range.value = value;
      }
      if (isDate(value)) {
        date.value = value;
      }
    } else {
      date.value = null;
    }
  };

  return {
    range,
    date,
    handleChange
  };
};

export default useCalendar;
