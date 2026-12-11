import * as React from 'react';
import { Primitive } from '@radix-ui/react-primitive';
import type { Scope } from '@radix-ui/react-context';
type ScopedProps<P> = P & {
    __scopeRadio?: Scope | undefined;
};
declare const createRadioScope: import("@radix-ui/react-context").CreateScope;
type RadioUserClick = {
    hasConsumerStoppedPropagation: boolean;
};
type RadioContextValue = {
    checked: boolean;
    disabled: boolean | undefined;
    required: boolean | undefined;
    name: string | undefined;
    form: string | undefined;
    value: string | number | readonly string[];
    control: HTMLButtonElement | null;
    setControl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
    userClick: RadioUserClick | null;
    onUserClick: (userClick: RadioUserClick) => void;
    isFormControl: boolean;
    bubbleInput: HTMLInputElement | null;
    setBubbleInput: React.Dispatch<React.SetStateAction<HTMLInputElement | null>>;
    onCheck(): void;
};
declare const useRadioContext: import("@radix-ui/react-context").UseScopedContext<RadioContextValue>;
interface RadioProviderProps {
    checked?: boolean | undefined;
    required?: boolean | undefined;
    disabled?: boolean | undefined;
    name?: string | undefined;
    form?: string | undefined;
    value?: string | number | readonly string[] | undefined;
    onCheck?: (() => void) | undefined;
    children?: React.ReactNode | undefined;
}
declare function RadioProvider(props: ScopedProps<RadioProviderProps>): React.JSX.Element;
interface RadioTriggerProps extends Omit<React.ComponentPropsWithoutRef<typeof Primitive.button>, keyof RadioProviderProps> {
    children?: React.ReactNode | undefined;
}
declare const RadioTrigger: React.ForwardRefExoticComponent<RadioTriggerProps & React.RefAttributes<HTMLButtonElement>>;
type PrimitiveButtonProps = React.ComponentPropsWithoutRef<typeof Primitive.button>;
interface RadioProps extends Omit<PrimitiveButtonProps, 'checked'> {
    checked?: boolean | undefined;
    required?: boolean | undefined;
    onCheck?: (() => void) | undefined;
}
declare const Radio: React.ForwardRefExoticComponent<RadioProps & React.RefAttributes<HTMLButtonElement>>;
type PrimitiveSpanProps = React.ComponentPropsWithoutRef<typeof Primitive.span>;
export interface RadioIndicatorProps extends PrimitiveSpanProps {
    /**
     * Used to force mounting when more control is needed. Useful when
     * controlling animation with React animation libraries.
     */
    forceMount?: true | undefined;
}
declare const RadioIndicator: React.ForwardRefExoticComponent<RadioIndicatorProps & React.RefAttributes<HTMLSpanElement>>;
type InputProps = React.ComponentPropsWithoutRef<typeof Primitive.input>;
interface RadioBubbleInputProps extends Omit<InputProps, 'checked'> {
}
declare const RadioBubbleInput: React.ForwardRefExoticComponent<RadioBubbleInputProps & React.RefAttributes<HTMLInputElement>>;
export { createRadioScope, useRadioContext, Radio, RadioProvider, RadioTrigger, RadioIndicator, RadioBubbleInput, };
export type { RadioProps, RadioProviderProps, RadioTriggerProps, RadioBubbleInputProps };
//# sourceMappingURL=radio.d.mts.map