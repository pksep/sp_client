import { defineStore } from 'pinia';
import type {
  ICommonIORegister,
  IInput,
  IOType,
  IOutput,
  InputType
} from '@/stores/interfaces/io';

interface IOState {
  _inputs: IInput[];
  _outputs: IOutput[];
  _commonIORegisters: ICommonIORegister[];
}

export const useIOStore = defineStore('io', {
  state: (): IOState => ({
    _inputs: [],
    _outputs: [],
    _commonIORegisters: []
  }),

  getters: {
    allInputs: state => state._inputs,
    allOutputs: state => state._outputs,
    allCommonIORegisters: state => state._commonIORegisters
  },

  actions: {
    setInputs(inputs: IInput[]): void {
      this._inputs = inputs.map(input => ({ ...input }));
    },

    upsertInput(input: IInput): void {
      const index = this._inputs.findIndex(item => item.id === input.id);
      const normalized = { ...input };

      if (index === -1) {
        this._inputs.unshift(normalized);
        return;
      }

      this._inputs[index] = normalized;
    },

    getInputById(id: number): IInput | null {
      return this._inputs.find(input => input.id === id) ?? null;
    },

    getInputsByType(inputType: InputType): IInput[] {
      return this._inputs.filter(input => input.inputType === inputType);
    },

    setOutputs(outputs: IOutput[]): void {
      this._outputs = outputs.map(output => ({ ...output }));
    },

    upsertOutput(output: IOutput): void {
      const index = this._outputs.findIndex(item => item.id === output.id);
      const normalized = { ...output };

      if (index === -1) {
        this._outputs.unshift(normalized);
        return;
      }

      this._outputs[index] = normalized;
    },

    getOutputById(id: number): IOutput | null {
      return this._outputs.find(output => output.id === id) ?? null;
    },

    setCommonIORegisters(registers: ICommonIORegister[]): void {
      this._commonIORegisters = registers.map(register => ({ ...register }));
    },

    upsertCommonIORegister(register: ICommonIORegister): void {
      const index = this._commonIORegisters.findIndex(
        item => item.id === register.id
      );
      const normalized = { ...register };

      if (index === -1) {
        this._commonIORegisters.unshift(normalized);
        return;
      }

      this._commonIORegisters[index] = normalized;
    },

    getCommonIORegister(
      ioType: IOType,
      inputOutputType: InputType | null
    ): ICommonIORegister | null {
      return (
        this._commonIORegisters.find(
          register =>
            register.ioType === ioType &&
            register.inputOutputType === inputOutputType
        ) ?? null
      );
    }
  }
});

