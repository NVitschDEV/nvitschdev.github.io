import React from 'react';
import type { Control } from 'react-hook-form';
type PanelProps = {
    control: Control;
    open: boolean;
    expanded: boolean;
    style?: React.CSSProperties;
    closeRef: React.RefObject<HTMLButtonElement | null>;
    onClose: () => void;
    onExpand: () => void;
};
export declare function Panel({ control, open, expanded, style, closeRef, onClose, onExpand, }: PanelProps): React.JSX.Element;
export {};
//# sourceMappingURL=panel.d.ts.map