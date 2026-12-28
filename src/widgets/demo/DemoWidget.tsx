import { useState, type ReactNode } from "react";

interface Props {
  title: string;
  template?: string;
  children?: ReactNode;
}

export const DemoWidget = ({
  title,
  template = "default",
  children,
}: Props) => {
  const [count, setCount] = useState(1);

  return (
    <div className="widget-demo">
      <p onClick={() => setCount((c) => c + 1)}>
        -= {title}/{template}: {count} =-
      </p>
      {children}
    </div>
  );
};
