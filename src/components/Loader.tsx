import React from "react";
import { iconContainer, loadingIcon } from "../styles/ui";

export interface LoaderProps {
  show: boolean;
  className?: string;
  loadingIconClass?: string;
  ariaLabel?: string;
}

const Loader: React.FC<LoaderProps> = ({
  show,
  className = "",
  loadingIconClass = "",
  ariaLabel = "Loading...",
}) => {
  return (
    <div
      className={`${iconContainer} ${show ? "flex" : "hidden"} ${className}`}
      aria-label={ariaLabel}
      aria-busy={show}
      role="status"
      data-testid="loader"
    >
      <div
        className={`${loadingIcon} ${loadingIconClass}`}
        aria-hidden="true"
      />
    </div>
  );
};

export default Loader;
