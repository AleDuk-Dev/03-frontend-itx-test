import { ButtonLink } from '../../components/Button/ButtonLink';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <StatusMessage
      title="Page not found"
      action={<ButtonLink to="/">Browse all phones</ButtonLink>}
    >
      There is nothing at this address.
    </StatusMessage>
  );
}
