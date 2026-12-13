/**
 * Sayfa bileşenini rota bazlı tembel yükler (kod bölme).
 *   lazy: page(() => import('../pages/X'))               varsayılan dışa aktarım
 *   lazy: page(() => import('../pages/Legal'), 'Terms')  adlandırılmış dışa aktarım
 */
export const page = (loader, exportName = 'default') => async () => ({ Component: (await loader())[exportName] })
