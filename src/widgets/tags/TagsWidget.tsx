import type { ReactNode } from "react";
import "./tags.scss";

interface Props {
  children?: ReactNode;
}

export const TagsWidget = ({ children }: Props) => (
  <ul className="tags">{children && children}</ul>
);

export const TagWidget = ({ children }: Props) => (
  <li className="tags__tag">{children && children}</li>
);
