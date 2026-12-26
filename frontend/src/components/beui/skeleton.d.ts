import * as React from "react";

export interface SkeletonProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  circle?: boolean;
  lines?: number;
  lineClassName?: string;
}

export function Skeleton(props: SkeletonProps): React.JSX.Element;
export default Skeleton;
