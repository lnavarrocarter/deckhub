# Cambios

## 0.14.0 (2026-11-30)

- Botón «Copiar token» en el menú rápido, con confirmación y acceso al portapapeles de la ventana correcta de Steam.
- Vista «Prueba de mandos» en Decky: selector de mando, botones iluminados e historial de pulsaciones, ambos sticks y porcentajes de gatillos mediante el flujo de entrada crudo de Steam.
- Mantén B durante dos segundos para cerrar la prueba. No modifica las asignaciones del juego.
- Pruebas automatizadas del estado de controles y de la apertura y limpieza de suscripciones.

## 0.13.1 (2026-10-29)

- El servicio de DeckHub queda habilitado después de actualizar (antes, la desinstalación de la versión anterior lo dejaba deshabilitado y solo arrancaba cuando Decky cargaba el plugin).

## 0.13.0 (2026-10-29)

- Actualizaciones automáticas: DeckHub revisa GitHub Releases cada 6 horas, avisa en el menú rápido y en Ajustes, y se actualiza con un toque (Decky lo instala con su confirmación y comprueba la huella SHA-256 del zip). DeckHub no está en la tienda de Decky: su política no acepta código escrito con IA.

## 0.12.0 (2026-10-29)

- Pestaña «Rendimiento» (y sección en el menú rápido): ajustes de memoria al estilo de CryoUtilities (swappiness, compactación proactiva, page lock unfairness, desfragmentación de huge pages), tamaño del archivo de swap y guía para la VRAM. Muestra valores actuales y recomendados, aplica por ajuste, persiste al reiniciar y se revierte con un botón.
- Personalización dividida en subpestañas (Portadas, Temas, Videos de arranque, Fondos): una sección a la vez; los recomendados se cargan al abrir su pestaña.
- Ayudante con permisos de administrador limitado a esos ajustes (`/etc/deckhub/deckhub-tune`), instalado una vez por el usuario.

## 0.11.0 (2026-10-29)

Interfaz según la propuesta de layout (escritorio y móvil):

- Base visual nueva: colores, menú con íconos y contadores, búsqueda y campana de alertas arriba; en el móvil, pestañas abajo (Juegos, Ofertas, Emuladores, Partidas, Más).
- Juegos: «Continuar jugando» con imagen de fondo y Jugar, conteo por origen, Jugar al pasar sobre la portada, ROMs sin agregar a Steam marcadas y aviso si el plugin no responde.
- Detalle: ahora es una página del contenido (con «← Volver» y el botón Atrás del navegador), no una ventana encima; tarjetas de datos, carátulas actuales y precio en la tienda si el juego está en seguimiento.
- Ofertas: resumen (siguiendo, en oferta, en mínimo, alertas sin leer), filtros, orden, historial de precio por juego, campana por juego y alertas con «marcar leídas».
- Emuladores: logos reales (ícono del Flatpak o de Flathub), tarjeta de «necesita atención» con lista de comprobación y sección «Más consolas».
- Partidas: selector por emulador, «Respaldar» y menú «⋯» por juego (restaurar solo esa partida desde un respaldo, ver archivos, descargar, eliminar a la papelera con respaldo previo), historial y espacio de respaldos.
- Confirmaciones con diálogo propio (lo destructivo en rojo), estados vacíos y siluetas de carga.

## 0.10.0 (2026-10-29)

- Multi-idioma: el panel y el plugin usan el idioma de Steam (español e inglés); selector 🌐 en el panel. Los idiomas son archivos JSON (`py_modules/deckhub/web/i18n/`), ver `docs/translating.md`.
- Panel: navegación agrupada (barra lateral en pantallas anchas), tarjeta de «Primeros pasos» y el token ya no se pide solo por abrir la página.
- Plugin: secciones reordenadas, código QR del panel y botón para abrirlo en el Deck.
- Guía de instalación para usuarios (README en inglés y español, `docs/install.md`), enlace fijo a la última versión e imagen para la tienda.

## 0.9.1 (2026-10-29)

- «Descargar todo» ya inicia las descargas: las llamadas a Steam llevan el equipo (este Deck), como hace la propia interfaz de Steam. Adelanta también las programadas por la restricción horaria de actualizaciones.
- La barra de «Descargar todo» se muestra abajo de la lista de Descargas.

## 0.9.0 (2026-10-29)

- «Descargar todo»: pone en cola e inicia todas las actualizaciones pendientes de Steam. Disponible en la página Descargas de Steam, en el menú rápido y en la pestaña Juegos del panel.

## 0.8.1 (2026-10-29)

- La lista de deseados se importa desde el cliente de Steam (con tu sesión) aunque el perfil no la muestre, y se sincroniza cada 30 minutos.
- Se guardan también ignorados, seguidos y etiquetas recomendadas de la tienda, para las recomendaciones.

## 0.8.0 (2026-10-29)

- Pestaña «Ofertas»: seguimiento de precios de Steam en tu moneda (lista de deseados o búsqueda), descuento y fin de la oferta, compatibilidad con Deck, reseñas y mínimo histórico (DeckHub o IsThereAnyDeal).
- Alertas por precio objetivo o mínimo histórico; revisión cada 6 horas y notificación en el Deck que abre la tienda.

## 0.7.0 (2026-10-29)

- Pestaña Juegos rehecha: biblioteca unificada (Steam + emulación + accesos directos) en cuadrícula de portadas o lista, con filtros, orden e insignia de compatibilidad con Steam Deck.
- Ficha de detalle por juego: resumen (tiempo, tamaño, ProtonDB, actualizaciones/DLC), carátulas, ejecución (Jugar, opciones de lanzamiento, Proton) y opciones (ocultar, agregar/quitar de Steam).
- El plugin aplica en Steam: jugar, opciones de lanzamiento, versión de Proton y ocultar.
- Editor de carátulas reutilizable (Personalización y detalle).

## 0.6.0 (2026-10-29)

- Temas: con CSS Loader instalado, instalar/activar pasa por CSS Loader (trae las dependencias de los perfiles) y su interfaz se recarga para mostrar los cambios. Antes los perfiles quedaban sin sus temas.
- Portadas: galería de juegos instalados con su portada actual; al elegir un juego se ven sus 4 imágenes actuales y las opciones de cada tipo a la vez.
- Videos de arranque recomendados de steamdeckrepo.com y fondos de escritorio de Wallhaven (solo SFW), con descarga en un clic.

## 0.5.2 (2026-10-29)

- Botón «Instalar CSS Loader» en Personalización: la instalación la hace Decky, con su confirmación en pantalla.
- Instalar, activar o quitar un tema recarga CSS Loader automáticamente.

## 0.5.0 (2026-10-29)

- Pestaña «Personalización»:
  - Portadas, fondos y logos de SteamGridDB para cualquier juego de la biblioteca, con selector visual y restaurar originales.
  - Temas de DeckThemes para CSS Loader: explorar por categoría, instalar, activar y quitar.
  - Videos de arranque propios (`.webm`).
  - Fondo de escritorio de KDE.

## 0.4.0 (2026-10-29)

- Interruptor para abrir/cerrar el panel a la red (puerto 8765), en el plugin y en Ajustes. Cerrado, el daemon escucha solo en 127.0.0.1 y el plugin sigue funcionando.
- Pestaña «Tiempo de juego»: horas de toda la biblioteca de Steam, enviadas por el plugin.

## 0.3.0 (2026-10-29)

- El repositorio pasa a ser un plugin de Decky: el daemon viaja en `py_modules/` y el plugin lo instala, actualiza y desinstala como servicio de usuario.
- Menú rápido: dirección y token del panel web, y botón «Reiniciar daemon».
- Zip instalable (`scripts/build-zip.py`) y GitHub Actions que lo publica en cada etiqueta.
- Portadas: mensajes de error claros, espera progresiva cuando no hay conexión y aviso en Ajustes.
- Se quita el modo `debug` del plugin.

## 0.2.0 (2026-10-28)

- Módulo retro: detección de ROMs (PS2, Switch y más) y agrupación de actualizaciones/DLC de Switch.
- Catálogo, instalación y configuración de emuladores (PCSX2, Eden, RetroArch…).
- Accesos directos en Steam con colecciones, aplicados desde el plugin.
- Portadas automáticas desde SteamGridDB.
- Copias de seguridad de partidas (diarias y manuales), restauración y migración yuzu → Eden.
- Trucos para PCSX2 y Eden.
- Instalación de firmware y llaves de Switch aportados por el usuario.
- Pestaña Ajustes.

## 0.1.0

- Daemon con panel web: sistema, unidades y microSD (montaje y automontaje), archivos, espacio y paquetes Flatpak.
- Plugin de Decky con resumen del sistema y montaje de unidades.
