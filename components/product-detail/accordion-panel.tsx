import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

type AccordionPanelProps = {
  title: string;
  children: ReactNode;
  initiallyExpanded?: boolean;
};

export function AccordionPanel({
  title,
  children,
  initiallyExpanded = true,
}: AccordionPanelProps) {
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);

  return (
    <View className="mx-4 mt-4 rounded-[22px] border border-[#E6ECE8] bg-white px-4 py-4 shadow-sm">
      <TouchableOpacity
        className="min-h-9 flex-row items-center justify-between gap-3"
        onPress={() => setIsExpanded((expanded) => !expanded)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
      >
        <Text className="flex-1 text-xl font-bold text-[#202324]">{title}</Text>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color="#536176"
        />
      </TouchableOpacity>

      {isExpanded ? <View className="mt-4">{children}</View> : null}
    </View>
  );
}
