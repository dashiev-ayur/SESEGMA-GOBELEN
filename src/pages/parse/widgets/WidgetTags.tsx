import type { ReactNode } from "react";
import "./WidgetTags.scss";

interface Props {
  children?: ReactNode;
}

export const WidgetTags = ({ children }: Props) => (
  <ul className="tags">
    {children && children}
  </ul>
);

export const WidgetTag = ({ children }: Props) => (
  <li className="tags__tag">
    {children && children}
  </li>
);