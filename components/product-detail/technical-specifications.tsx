import { Text, View } from 'react-native';

import { AccordionPanel } from '@/components/product-detail/accordion-panel';

const specifications = [
  { label: 'Distribución', value: '75% Compacta (82 Teclas)' },
  { label: 'Keycaps', value: 'PBT Doble Inyección OEM' },
  { label: 'Tasa de Sondeo', value: '1000Hz (2.4Ghz y Cable)' },
  { label: 'Capacidad de Batería', value: '4000 mAh Li-ion' },
  { label: 'Peso', value: '860 gramos' },
];

export function TechnicalSpecifications() {
  return (
    <AccordionPanel title="Ficha Técnica Completa">
      <View>
        {specifications.map((specification, index) => (
          <View
            key={specification.label}
            className={`min-h-[54px] flex-row items-center justify-between gap-3 py-3 ${
              index === specifications.length - 1 ? '' : 'border-b border-[#EDF0EF]'
            }`}
          >
            <Text className="flex-1 text-[15px] text-[#58677E]">{specification.label}</Text>
            <Text className="flex-[1.25] text-right text-[15px] font-medium text-[#202324]">
              {specification.value}
            </Text>
          </View>
        ))}
      </View>
    </AccordionPanel>
  );
}
