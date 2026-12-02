// URL pública do site. Atrás do proxy, request.url aponta para o endereço
// interno do container, então links absolutos usam esta função.
export function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_BASE_URL || 'https://qiinovation.com.br').replace(/\/+$/, '');
}
