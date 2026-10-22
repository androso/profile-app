---
title: "Consumo del servicio de creación de productos con su categoría"
subtitle: "Proyecto Recurrly — Expo SDK 54, React Native, TypeScript"
author:
  - "Nombre: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_"
  - "Carnet: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_"
  - "Curso: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_"
date: "22 de octubre de 2026"
geometry: margin=2.5cm
fontsize: 12pt
---

\newpage

## Resumen técnico

Se integró el flujo de creación de productos sobre la pantalla
`app/(protected)/create-product.tsx`. La lógica vive en
`src/products/viewmodels/useCreateProduct.ts`.

**Categorías.** Al abrir la pantalla, `CategoryService.getCategories` consulta
`GET /categories` con el token de sesión. El selector abre un `Modal` que lista
el catálogo devuelto por el servicio. Al elegir una fila se guarda `categoryId`
y el nombre queda visible en el formulario.

**Registro.** El formulario exige nombre, categoría, SKU, descripción, precio
regular, stock inicial y stock mínimo. El precio de oferta es opcional. El
envío usa `ProductService.createProduct` (`POST /products/create`). El cuerpo
sigue el contrato `CreateProductRequest`: nombre, `categoryId`, descripción,
precios y stock. El SKU se valida en el formulario; el contrato del API no
incluye ese campo.

**Respuesta.** Tras una creación exitosa el código imprime el objeto completo
con `console.log` y `JSON.stringify`, y muestra `Alert.alert` con título
`Exito` y mensaje `Producto creado correctamente`.

\newpage

## Evidencia

| # | Evidencia | Descripción |
| --- | --- | --- |
| 1 | Modal de categorías | Modal abierto con las categorías cargadas desde el servicio. |
| 2 | Alerta de producto creado | Formulario completo y alerta nativa: Exito — Producto creado correctamente. |
| 3 | Console log | Terminal (Metro / VS Code) con el `console.log` del JSON devuelto por el API, incluyendo id y datos creados. |

\vspace{0.6cm}

### 1. Modal de categorías

\begin{center}
\fbox{\parbox[c][8cm][c]{0.9\textwidth}{\centering
\textit{Insertar captura del emulador con el modal de categorías abierto}}}
\end{center}

### 2. Alerta de producto creado

\begin{center}
\fbox{\parbox[c][8cm][c]{0.9\textwidth}{\centering
\textit{Insertar captura del formulario completo y la alerta de éxito}}}
\end{center}

### 3. Console log en terminal

\begin{center}
\fbox{\parbox[c][8cm][c]{0.9\textwidth}{\centering
\textit{Insertar captura de la terminal con la respuesta JSON de createProduct}}}
\end{center}
