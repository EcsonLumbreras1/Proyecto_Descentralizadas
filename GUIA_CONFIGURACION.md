# Guía de Configuración - Proyecto NFT con Hardhat

## ¿Qué es este proyecto?

Este es un proyecto de blockchain para crear y desplegar **NFTs (Tokens No Fungibles)** en la red Ethereum Sepolia (testnet). Utiliza:
- **Hardhat**: Framework de desarrollo para Ethereum
- **OpenZeppelin**: Librería estándar de contratos inteligentes seguros
- **Alchemy**: Proveedor de nodo RPC para conectarse a la blockchain
- **Pinata**: Servicio IPFS para almacenar los metadatos e imágenes de los NFTs

---

## Estructura del Proyecto

```
Proyecto1/
├── contracts/          # Contratos inteligentes en Solidity
│   ├── NFT.sol        # Contrato principal del NFT (ERC721)
│   └── Lock.sol       # Contrato de ejemplo
├── scripts/           # Scripts de despliegue
│   └── deploy.js      # Script para desplegar el contrato NFT
├── test/              # Tests (opcional)
├── artifacts/         # Archivos compilados (generados automáticamente)
├── cache/             # Cache de Hardhat
├── .env               # Variables de entorno (NO COMPARTIR)
├── hardhat.config.js  # Configuración de Hardhat
└── package.json       # Dependencias del proyecto
```

---

## ¿Cómo Funciona?

### 1. Contrato NFT (NFT.sol)
- Es un contrato ERC721 (estándar de NFT en Ethereum)
- Nombre del token: **NFTaco**
- Permite mintear (crear) nuevos NFTs
- Solo el dueño del contrato puede crear NFTs
- Cada NFT tiene una URI única que apunta a sus metadatos en IPFS

### 2. Script de Despliegue (deploy.js)
- Despliega el contrato NFT en la red Sepolia
- Muestra la dirección del contrato desplegado

### 3. Configuración (hardhat.config.js)
- Define la red Sepolia como red por defecto
- Usa las credenciales de Alchemy para conectarse
- Usa tu clave privada para firmar transacciones

---

## Variables de Entorno Necesarias

Necesitas crear un archivo `.env` con estas variables:

| Variable | Descripción | Dónde Obtenerla |
|----------|-------------|-----------------|
| `API_URL` | URL del nodo RPC de Alchemy | [alchemy.com](https://www.alchemy.com) - Crear app en Sepolia |
| `PRIVATE_KEY` | Clave privada de tu wallet | MetaMask → Detalles de cuenta → Exportar clave privada (⚠️ NUNCA COMPARTIR) |
| `PUBLIC_KEY` | Dirección pública de tu wallet | MetaMask → Tu dirección (0x...) |
| `PINATA_API_KEY` | API Key de Pinata | [pinata.cloud](https://www.pinata.cloud) → Developers → API Keys |
| `PINATA_SECRET_KEY` | Secret Key de Pinata | Mismo lugar que API Key |
| `NFT_CONTRACT_ADDRESS` | Dirección del contrato desplegado | Se genera después de desplegar |

---

## Pasos para Configurar TU Proyecto

### 1. Obtener Credenciales de Alchemy

1. Ve a [https://www.alchemy.com](https://www.alchemy.com)
2. Crea una cuenta gratuita
3. Crea una nueva app:
   - Chain: **Ethereum**
   - Network: **Sepolia**
4. Copia la **HTTPS URL** (ejemplo: `https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY`)
5. Esta es tu `API_URL`

### 2. Obtener Credenciales de Pinata

1. Ve a [https://www.pinata.cloud](https://www.pinata.cloud)
2. Crea una cuenta gratuita
3. Ve a **Developers → API Keys**
4. Crea una nueva API Key con permisos de:
   - `pinFileToIPFS`
   - `pinJSONToIPFS`
5. Copia el `API Key` y el `API Secret`
6. Estas son tu `PINATA_API_KEY` y `PINATA_SECRET_KEY`

### 3. Obtener tu Clave Privada (MetaMask)

⚠️ **ADVERTENCIA**: La clave privada da acceso total a tus fondos. NUNCA la compartas ni la subas a GitHub.

1. Abre MetaMask
2. Haz clic en los 3 puntos → Detalles de cuenta
3. Clic en "Exportar clave privada"
4. Ingresa tu contraseña de MetaMask
5. Copia la clave privada (ejemplo: `abc123...` sin el `0x`)
6. Esta es tu `PRIVATE_KEY` (sin el prefijo `0x`)

### 4. Obtener Sepolia ETH (Testnet)

Necesitas ETH de prueba para pagar las transacciones:

1. Ve a [https://sepoliafaucet.com](https://sepoliafaucet.com) o [https://www.alchemy.com/faucets/ethereum-sepolia](https://www.alchemy.com/faucets/ethereum-sepolia)
2. Ingresa tu dirección pública (PUBLIC_KEY)
3. Solicita ETH de prueba

### 5. Configurar el archivo .env

Crea un archivo `.env` en la raíz del proyecto con tus propios valores:

```env
API_URL="https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY_AQUI"
PRIVATE_KEY="tu_clave_privada_sin_0x"
PUBLIC_KEY="0xTU_DIRECCION_PUBLICA"
PINATA_API_KEY="tu_pinata_api_key"
PINATA_SECRET_KEY="tu_pinata_secret_key"
NFT_CONTRACT_ADDRESS=""
```

---

## Instalación y Despliegue

### Instalar Dependencias
```bash
npm install
```

### Compilar el Contrato
```bash
npx hardhat compile
```

### Desplegar el Contrato
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Después del despliegue:
1. Copia la dirección del contrato que aparece en la consola
2. Pégala en tu `.env` como `NFT_CONTRACT_ADDRESS`

---

## Mintear (Crear) un NFT

Para crear un NFT necesitas:

1. **Subir la imagen a Pinata (IPFS)**:
   - Ve a Pinata → Upload → Selecciona tu imagen
   - Copia el CID (ejemplo: `QmX...`)
   - La URL será: `https://gateway.pinata.cloud/ipfs/{CID}`

2. **Crear el metadata JSON**:
```json
{
  "name": "Mi NFT #1",
  "description": "Descripción de mi NFT",
  "image": "ipfs://QmX.../imagen.png",
  "attributes": [
    {"trait_type": "Color", "value": "Azul"},
    {"trait_type": "Rareza", "value": "Común"}
  ]
}
```

3. **Subir el metadata a Pinata**:
   - Sube el archivo JSON
   - Copia el CID del JSON

4. **Crear script de mint** (puedes crear `scripts/mint.js`):
```javascript
const { ethers } = require("hardhat");

async function main() {
    const NFT = await ethers.getContractFactory("NFTClase");
    const nft = NFT.attach(process.env.NFT_CONTRACT_ADDRESS);

    const recipient = process.env.PUBLIC_KEY;
    const tokenURI = "ipfs://QmX.../metadata.json"; // Tu CID del JSON

    const tx = await nft.mintNFT(recipient, tokenURI);
    await tx.wait();

    console.log("NFT Minteado!");
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
```

5. **Ejecutar el mint**:
```bash
npx hardhat run scripts/mint.js --network sepolia
```

---

## Errores Comunes y Soluciones

### Error: "insufficient funds"
- Necesitas más Sepolia ETH en tu wallet
- Visita un faucet de Sepolia

### Error: "cannot read properties of undefined (reading 'hash')"
- El método de despliegue ha cambiado en ethers v6
- Usa el script corregido en `deploy.js`

### Error: "_exists is not defined"
- OpenZeppelin actualizó su librería
- Usa `_ownerOf(tokenId) != address(0)` en lugar de `_exists`

### Error: "invalid API key"
- Verifica que tu `API_URL` de Alchemy sea correcta
- Revisa que el proyecto en Alchemy esté activo

---

## Seguridad

⚠️ **IMPORTANTE**:

1. **NUNCA** compartas tu `.env`
2. **NUNCA** subas tu `PRIVATE_KEY` a GitHub
3. Agrega `.env` a tu `.gitignore`:
```
.env
node_modules/
artifacts/
cache/
```

4. Usa el archivo `.env.example` para compartir la estructura sin los valores reales

---

## Personalización

### Cambiar Nombre del NFT
En [NFT.sol:14](contracts/NFT.sol#L14):
```solidity
constructor() ERC721("TuNombre", "TuSimbolo") {}
```

### Cambiar Red (ej. Mumbai, Polygon)
En [hardhat.config.js:10-15](hardhat.config.js#L10-15):
```javascript
networks: {
  mumbai: {
    url: "https://polygon-mumbai.g.alchemy.com/v2/TU_KEY",
    accounts: [`0x${process.env.PRIVATE_KEY}`]
  }
}
```

---

## Recursos Adicionales

- **Hardhat Docs**: [https://hardhat.org/docs](https://hardhat.org/docs)
- **OpenZeppelin Docs**: [https://docs.openzeppelin.com](https://docs.openzeppelin.com)
- **Alchemy Docs**: [https://docs.alchemy.com](https://docs.alchemy.com)
- **Pinata Docs**: [https://docs.pinata.cloud](https://docs.pinata.cloud)
- **Sepolia Explorer**: [https://sepolia.etherscan.io](https://sepolia.etherscan.io)

---

## Comandos Útiles

```bash
# Ver ayuda
npx hardhat help

# Compilar contratos
npx hardhat compile

# Limpiar cache
npx hardhat clean

# Ejecutar tests
npx hardhat test

# Verificar contrato en Etherscan
npx hardhat verify --network sepolia DIRECCION_CONTRATO
```

---

## Siguiente Pasos

1. ✅ Configurar variables de entorno
2. ✅ Desplegar el contrato
3. Subir assets a Pinata
4. Crear metadata JSON
5. Mintear tu primer NFT
6. Ver tu NFT en OpenSea Testnet: `https://testnets.opensea.io/assets/sepolia/{CONTRACT_ADDRESS}/{TOKEN_ID}`
