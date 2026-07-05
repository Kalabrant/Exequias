# Ritual de Exequias

Aplicación web sencilla para celebrar el rito de exequias en la casa del
difunto o en la funeraria. Con unos pocos toques se configura la celebración
(sexo, edad, lugar y circunstancias especiales) y la app genera el rito
completo, listo para leer desde el teléfono o la tableta.

## Estructura del rito

1. Saludo
2. Oración colecta
3. Evangelio (texto completo, elegido automáticamente según la edad)
4. Peticiones
5. Responso (antífona «Yo soy la Resurrección y la Vida…», oración,
   padrenuestro, aspersión del cuerpo y antífona de nuevo)
6. Recomendación del alma
7. Oración de cierre
8. Bendición

Los textos se adaptan automáticamente al sexo y edad del difunto, al lugar de
la celebración y a las circunstancias marcadas (muerte súbita, muerte trágica,
larga enfermedad, madre o padre de familia, familia muy afligida, persona
alejada de la fe).

## Uso

No requiere instalación ni conexión a un servidor: es un sitio estático.
Basta abrir `index.html` en cualquier navegador.

Controles en la pantalla del rito:

- **A− / A+** — reducir o agrandar la letra (se recuerda la preferencia)
- **☽** — alternar modo claro / oscuro
- **🖨** — imprimir el rito ya configurado

## Publicar en GitHub Pages

1. Cree un repositorio en GitHub y suba estos archivos
   (`index.html`, `styles.css`, `app.js`, `textos.js`).
2. En el repositorio, vaya a **Settings → Pages**.
3. En *Source* elija **Deploy from a branch**, rama `main`, carpeta `/ (root)`
   y guarde.
4. En unos minutos la app quedará disponible en
   `https://SU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

Una vez cargada en el navegador del teléfono, la app funciona también sin
conexión mientras la pestaña siga abierta, ya que todo el contenido es local.
