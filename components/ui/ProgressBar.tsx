import React from "react";
import { View } from "react-native";

interface ProgressSegment {
  percent: number;
  color: string;
}

interface ProgressBarProps {
  segments: ProgressSegment[];
  height?: number;
  className?: string;
  backgroundColor?: string;
}

export function ProgressBar({ segments, height = 8, className, backgroundColor = "#E5E7EB" }: ProgressBarProps) {
  const totalPercent = segments.reduce((sum, s) => sum + s.percent, 0);
  const overflow = totalPercent > 100;

  return (
    <View
      className={`flex-row rounded-full overflow-hidden ${className || ''}`}
      style={{ height, backgroundColor: overflow ? backgroundColor : backgroundColor }}
    >
      {segments.map((segment, index) => (
        <View
          key={index}
          style={{
            width: `${Math.min(segment.percent, 100)}%`,
            backgroundColor: segment.color,
            borderRadius: index === 0 ? 9999 : 0,
            borderTopRightRadius: index === segments.length - 1 ? 9999 : 0,
            borderBottomRightRadius: index === segments.length - 1 ? 9999 : 0,
          }}
        />
      ))}
    </View>
  );
}
