import * as React from 'react';
import { Primitive } from '@radix-ui/react-primitive';
declare const createProgressScope: import("@radix-ui/react-context").CreateScope;
type PrimitiveDivProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;
interface ProgressProps extends PrimitiveDivProps {
    value?: number | null | undefined;
    max?: number | undefined;
    getValueLabel?: {
        bivarianceHack(value: number, max: number): string;
    }['bivarianceHack'] | undefined;
}
declare const Progress: React.ForwardRefExoticComponent<ProgressProps & React.RefAttributes<HTMLDivElement>>;
interface ProgressIndicatorProps extends PrimitiveDivProps {
}
declare const ProgressIndicator: React.ForwardRefExoticComponent<ProgressIndicatorProps & React.RefAttributes<HTMLDivElement>>;
export { createProgressScope, Progress, ProgressIndicator, Progress as Root, ProgressIndicator as Indicator, };
export type { ProgressProps, ProgressIndicatorProps };
//# sourceMappingURL=progress.d.mts.map