import type { ReactNode } from 'react';

import { Row } from '../Row/Row';
import { Text } from '../Text/Text';

export interface SectionHeadProps {
  title: string;
  action?: ReactNode;
}

/** The title above a group of cards or rows, with an optional action on the right. */
export function SectionHead({ title, action }: SectionHeadProps) {
  return (
    <Row between>
      <Text variant="displaySm" heading>
        {title}
      </Text>
      {action}
    </Row>
  );
}
