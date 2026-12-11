import React from 'react';
import type { Control, FieldValues } from 'react-hook-form';
export type Placement = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type DevToolProps<T extends FieldValues = FieldValues> = {
    id?: string;
    control?: Control<T>;
    placement?: Placement;
    styles?: {
        button?: React.CSSProperties;
        panel?: React.CSSProperties;
    };
};
export declare const DevTool: <T extends FieldValues>({ control, ...props }?: DevToolProps<T>) => React.JSX.Element;
//# sourceMappingURL=devTool.d.ts.map