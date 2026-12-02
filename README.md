# Inventory Service

Microservice de gestion du stock (E-commerce MSOA).

**Responsabilité :** consulter, vérifier, réserver et libérer le stock des produits.

## Lancer le service

```bash
npm install
cp .env.example .env
# Windows : copy .env.example .env

npm start
```

Le service REST démarre sur le port `8083` par défaut.

Le service gRPC démarre sur le port `50051` par défaut.

## Endpoints REST

| Méthode | URL | Description |
|---|---|---|
| GET | `/health` | État du service |
| GET | `/api/inventory/:productId` | Stock d'un produit |
| POST | `/api/inventory/check` | Vérifier la disponibilité d'une liste d'items |
| POST | `/api/inventory/reserve` | Réserver le stock (appelé par Orders) |
| POST | `/api/inventory/release` | Libérer le stock (compensation) |

Body pour check/reserve/release :

```json
{
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

## API gRPC

Le service expose également une interface gRPC définie dans `proto/inventory.proto`.

| Méthode RPC | Description |
|---|---|
| `GetStock` | Consulter le stock d'un produit |
| `CheckAvailability` | Vérifier la disponibilité des produits |
| `ReserveStock` | Réserver le stock |
| `ReleaseStock` | Libérer le stock |

Adresse gRPC par défaut : `localhost:50051`.

Les interfaces REST et gRPC utilisent le même repository et la même base de données.

## Service Discovery et API Gateway

Inventory s'enregistre auprès du Service Registry géré par l'API Gateway.

| Élément | Valeur |
|---|---|
| Nom logique du service | `inventory-service` |
| Adresse REST enregistrée | `http://localhost:8083` |
| URL du Registry | Configurée avec `REGISTRY_URL` |
| Client d'enregistrement | `src/registryClient.js` |

Au démarrage, `server.js` lance le serveur REST, le serveur gRPC et déclenche l'enregistrement d'Inventory auprès du Registry.

Le fichier `registryClient.js` envoie une requête HTTP `POST` à `/registry/register` avec le nom logique et l'adresse REST du service.

Si l'enregistrement échoue, le client réessaie automatiquement toutes les 5 secondes jusqu'à ce que l'enregistrement réussisse.

Les adresses sont configurables dans le fichier `.env`.

## Variables d'environnement

Le service se configure via un fichier `.env` (modèle fourni : `.env.example`).

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `PORT` | Port REST | `8083` |
| `GRPC_PORT` | Port gRPC | `50051` |
| `FRONTEND_URL` | Origine frontend autorisée (CORS) | `http://localhost:5173` |
| `ORDERS_SERVICE_URL` | URL du service Orders | `http://localhost:8084` |
| `CATALOG_SERVICE_URL` | URL du service Catalog | `http://localhost:8082` |
| `REGISTRY_URL` | Adresse de l'API Gateway / Registry | `http://localhost:8080` |
| `SERVICE_NAME` | Nom logique enregistré | `inventory-service` |
| `SERVICE_ADDRESS` | Adresse REST annoncée au Registry | `http://localhost:8083` |

Si `.env` est absent, les valeurs par défaut définies dans le code sont utilisées lorsqu'elles existent.

**Important :** `localhost` convient pour un environnement où Gateway et Inventory fonctionnent sur le même ordinateur. Si Gateway fonctionne sur un autre ordinateur, `REGISTRY_URL` doit être remplacée par l'adresse réseau accessible de cet ordinateur.

## Base de données

SQLite : `db/inventory.db`.

Inventory est le seul service responsable de cette base de données.

## Structure principale

```text
inventory-service/
├── db/
├── proto/
│   └── inventory.proto
├── src/
│   ├── app.js
│   ├── db.js
│   ├── grpcServer.js
│   ├── inventoryRepository.js
│   ├── registryClient.js
│   ├── server.js
│   └── testGrpcClient.js
├── .env.example
├── CONTRACT.md
├── package.json
└── README.md
```

## Frontend

https://github.com/ZOUHEIRBN/MSOA-E-com-Demo