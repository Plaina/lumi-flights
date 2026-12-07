/// URL base do BFF Next.js.
/// Em desenvolvimento local o BFF corre em http://localhost:3000.
const String kBffBaseUrl = String.fromEnvironment(
  'BFF_BASE_URL',
  defaultValue: 'http://localhost:3000',
);
