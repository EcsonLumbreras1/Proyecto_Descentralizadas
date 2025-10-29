# Carpeta de Imágenes para NFTs

Coloca aquí las imágenes que quieras convertir en NFTs.

## Formatos Soportados
- PNG
- JPG/JPEG
- GIF
- SVG

## Ejemplo de Uso

1. Coloca tu imagen en esta carpeta (ej: `mi-nft.png`)
2. Edita [scripts/nfts.js](../scripts/nfts.js) línea 100:
   ```javascript
   const imagePath = './images/mi-nft.png'
   ```
3. Ejecuta:
   ```bash
   node scripts/nfts.js
   ```
