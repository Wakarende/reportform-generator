import React from "react";
import { cn } from "../../../lib/utils.ts";

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  className,
  delay = 0,
}) => {
  return (
    <div
      className={cn(
        "feature-card  bg-white p-6 rounded-lg shadow-lg border border-beige-500",
        className
      )}
      style={
        {
          // animationDelay: `${delay}ms`,
          // animationFillMode: "forwards",
        }
      }
    >
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-md bg-grey-100 text-grey-900">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-semibold mb-2 text-grey -900 ">{title}</h3>
      <p className="text-grey-500">{description}</p>
    </div>
  );
};

export default FeatureCard;
