import * as React from "react";

export interface EmptyStateProps {
  icon?: React.ComponentType<{ size?: number | string; className?: string }>;
  title?: React.ReactNode;
  children?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState(props: EmptyStateProps): React.JSX.Element;
export default EmptyState;
