import * as React from 'react';
import { Primitive } from '@radix-ui/react-primitive';
declare const createAvatarScope: import("@radix-ui/react-context").CreateScope;
declare const ImageLoadingStatus: {
    readonly Idle: "idle";
    readonly Loading: "loading";
    readonly Loaded: "loaded";
    readonly Error: "error";
};
type ImageLoadingStatus = (typeof ImageLoadingStatus)[keyof typeof ImageLoadingStatus];
type PrimitiveSpanProps = React.ComponentPropsWithoutRef<typeof Primitive.span>;
interface AvatarProps extends PrimitiveSpanProps {
}
declare const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLSpanElement>>;
type PrimitiveImageProps = React.ComponentPropsWithoutRef<typeof Primitive.img>;
interface AvatarImageProps extends PrimitiveImageProps {
    onLoadingStatusChange?: {
        bivarianceHack(status: ImageLoadingStatus): void;
    }['bivarianceHack'] | undefined;
}
declare const AvatarImage: React.ForwardRefExoticComponent<AvatarImageProps & React.RefAttributes<HTMLImageElement>>;
interface AvatarFallbackProps extends PrimitiveSpanProps {
    delayMs?: number | undefined;
}
declare const AvatarFallback: React.ForwardRefExoticComponent<AvatarFallbackProps & React.RefAttributes<HTMLSpanElement>>;
export { createAvatarScope, Avatar, AvatarImage, AvatarFallback, Avatar as Root, AvatarImage as Image, AvatarFallback as Fallback, };
export type { AvatarProps, AvatarImageProps, AvatarFallbackProps };
//# sourceMappingURL=avatar.d.mts.map