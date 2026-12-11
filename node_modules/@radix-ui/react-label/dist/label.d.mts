import * as React from 'react';
import { Primitive } from '@radix-ui/react-primitive';
type PrimitiveLabelProps = React.ComponentPropsWithoutRef<typeof Primitive.label>;
interface LabelProps extends PrimitiveLabelProps {
}
declare const Label: React.ForwardRefExoticComponent<LabelProps & React.RefAttributes<HTMLLabelElement>>;
export { Label, Label as Root, };
export type { LabelProps };
//# sourceMappingURL=label.d.mts.map