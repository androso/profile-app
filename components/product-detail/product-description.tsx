import { Text } from 'react-native';

import { AccordionPanel } from '@/components/product-detail/accordion-panel';

type ProductDescriptionProps = {
  description?: string;
};

export function ProductDescription({ description }: ProductDescriptionProps) {
  return (
    <AccordionPanel title="Descripción del Producto">
      <Text className="text-[17px] leading-7 text-[#46514B]">
        {description?.trim() || 'Este producto no tiene una descripción disponible.'}
      </Text>
    </AccordionPanel>
  );
}
