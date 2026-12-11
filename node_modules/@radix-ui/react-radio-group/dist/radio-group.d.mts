import * as React from 'react';
import { Primitive } from '@radix-ui/react-primitive';
import * as RovingFocusGroup from '@radix-ui/react-roving-focus';
import { type Radio, RadioTrigger, RadioBubbleInput, RadioIndicator } from './radio.mjs';
import type { Scope } from '@radix-ui/react-context';
type ScopedProps<P> = P & {
    __scopeRadioGroup?: Scope | undefined;
};
declare const createRadioGroupScope: import("@radix-ui/react-context").CreateScope;
type RadioGroupContextValue = {
    name?: string | undefined;
    form?: string | undefined;
    required: boolean;
    disabled: boolean;
    value: string | null;
    onValueChange(value: string): void;
};
type RovingFocusGroupProps = React.ComponentPropsWithoutRef<typeof RovingFocusGroup.Root>;
type PrimitiveDivProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;
interface RadioGroupProps extends PrimitiveDivProps {
    name?: RadioGroupContextValue['name'] | undefined;
    form?: React.ComponentPropsWithoutRef<typeof Radio>['form'] | undefined;
    required?: React.ComponentPropsWithoutRef<typeof Radio>['required'] | undefined;
    disabled?: React.ComponentPropsWithoutRef<typeof Radio>['disabled'] | undefined;
    dir?: RovingFocusGroupProps['dir'] | undefined;
    orientation?: RovingFocusGroupProps['orientation'] | undefined;
    loop?: RovingFocusGroupProps['loop'] | undefined;
    defaultValue?: string | undefined;
    value?: string | null | undefined;
    onValueChange?: RadioGroupContextValue['onValueChange'] | undefined;
}
declare const RadioGroup: React.ForwardRefExoticComponent<RadioGroupProps & React.RefAttributes<HTMLDivElement>>;
interface RadioGroupItemProviderProps {
    value: string;
    disabled?: boolean | undefined;
    children?: React.ReactNode | undefined;
}
declare function RadioGroupItemProvider(props: ScopedProps<RadioGroupItemProviderProps>): React.JSX.Element;
interface RadioGroupItemTriggerProps extends React.ComponentPropsWithoutRef<typeof RadioTrigger> {
}
declare const RadioGroupItemTrigger: React.ForwardRefExoticComponent<RadioGroupItemTriggerProps & React.RefAttributes<HTMLButtonElement>>;
type RadioProps = React.ComponentPropsWithoutRef<typeof Radio>;
interface RadioGroupItemProps extends Omit<RadioProps, 'onCheck' | 'name'> {
    value: string;
}
declare const RadioGroupItem: React.ForwardRefExoticComponent<RadioGroupItemProps & React.RefAttributes<HTMLButtonElement>>;
interface RadioGroupItemBubbleInputProps extends React.ComponentPropsWithoutRef<typeof RadioBubbleInput> {
}
declare const RadioGroupItemBubbleInput: React.ForwardRefExoticComponent<RadioGroupItemBubbleInputProps & React.RefAttributes<HTMLInputElement>>;
type RadioIndicatorProps = React.ComponentPropsWithoutRef<typeof RadioIndicator>;
interface RadioGroupIndicatorProps extends RadioIndicatorProps {
}
declare const RadioGroupIndicator: React.ForwardRefExoticComponent<RadioGroupIndicatorProps & React.RefAttributes<HTMLSpanElement>>;
export { createRadioGroupScope, RadioGroup, RadioGroupItem, RadioGroupItemProvider, RadioGroupItemTrigger, RadioGroupItemBubbleInput, RadioGroupIndicator, RadioGroup as Root, RadioGroupItem as Item, RadioGroupItemProvider as ItemProvider, RadioGroupItemTrigger as ItemTrigger, RadioGroupItemBubbleInput as ItemBubbleInput, RadioGroupIndicator as Indicator, };
export type { RadioGroupProps, RadioGroupItemProps, RadioGroupItemProviderProps, RadioGroupItemTriggerProps, RadioGroupItemBubbleInputProps, RadioGroupIndicatorProps, };
//# sourceMappingURL=radio-group.d.mts.map