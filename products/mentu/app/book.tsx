import { WelcomeScreen } from '../features/login';
import { BlankScreen } from '../features/nav';

export default function Book() {
  return (
    <WelcomeScreen needsAccount>
      <BlankScreen title="book" />
    </WelcomeScreen>
  );
}
