import type { ReactNode } from "react";

interface Props {
  title: string;
  children?: ReactNode;
}

export const WidgetInfo = ({ title, children }: Props) => (
  <div className="widget-info">
    <p>[{title}]</p>
    {children && <div className="widget-info__content">{children}</div>}
  </div>
);
