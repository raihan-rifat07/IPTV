import * as React from "react";

export interface LoaderProps {
  variant?: string;
  size?: number;
  speed?: number;
  label?: string;
  labels?: Record<string, string>;
  className?: string;
}

export function Loader(props: LoaderProps): React.JSX.Element;
export const loaderMessages: Record<string, unknown>;
