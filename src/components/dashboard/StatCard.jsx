import React from "react";
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from "@heroicons/react/24/outline";

const StatCard = ({
  title,
  value,
  icon: Icon,
  color = "blue",
  change,
  trend,
  description,
}) => {
  const colorMap = {
    blue: "text-blue-600 bg-blue-100",
    green: "text-green-600 bg-green-100",
    purple: "text-purple-600 bg-purple-100",
    orange: "text-orange-600 bg-orange-100",
    red: "text-red-600 bg-red-100",
  };

  const trendMap = {
    up: {
      icon: ArrowTrendingUpIcon,
      color: "text-green-600",
    },
    down: {
      icon: ArrowTrendingDownIcon,
      color: "text-red-600",
    },
  };

  const TrendIcon = trendMap[trend]?.icon;

  return (
    <div className="bg-white rounded-2xl shadow-corporate border border-gray-100 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
        </div>

        <div
          className={`w-12 h-12 flex items-center justify-center rounded-xl ${
            colorMap[color] || colorMap.blue
          }`}
        >
          {Icon && <Icon className="w-6 h-6" />}
        </div>
      </div>

      {(change || description) && (
        <div className="mt-4 flex items-center mt-10 justify-between text-sm">
          <div className="flex items-center">
            {TrendIcon && (
              <TrendIcon
                className={`w-4 h-4 mr-1 ${trendMap[trend]?.color}`}
              />
            )}
            {change && (
              <span className={`font-medium ${trendMap[trend]?.color}`}>
                {change}
              </span>
            )}
          </div>

          {description && (
            <span className="text-gray-500">{description}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
