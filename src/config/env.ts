/** Producción — único entorno configurado. */
export const env = {
  apiUrl:
    'https://gateway.orangemeadow-18e2d183.eastus2.azurecontainerapps.io/api',
  graphqlUrl:
    'https://gateway.orangemeadow-18e2d183.eastus2.azurecontainerapps.io/graphql',
  hotelLogoUrl:
    'https://res.cloudinary.com/dtvcpuop4/image/upload/v1777404436/hotellasvelas_chjy55.png',
  /**
   * Activar cuando el Orchestrator con el schema marketplace esté desplegado en Azure.
   * Mientras tanto la app usa REST (mismo contrato que alojamiento-frontend).
   */
  useGraphQL: false,
};
