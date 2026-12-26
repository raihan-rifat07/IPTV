import * as React from "react";

export interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: "pill" | "underline" | string;
  icons?: string;
  labels?: Record<string, string>;
  sound?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  wrapperClassName?: string;
  children?: React.ReactNode;
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  icon?: React.ReactNode;
  indicatorClassName?: string;
  labelClassName?: string;
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export function Tabs(props: TabsProps): React.JSX.Element;
export function TabsList(props: TabsListProps): React.JSX.Element;
export function TabsTrigger(props: TabsTriggerProps): React.JSX.Element;
export function TabsContent(props: TabsContentProps): React.JSX.Element;
export const tabsMessages: Record<string, unknown>;
