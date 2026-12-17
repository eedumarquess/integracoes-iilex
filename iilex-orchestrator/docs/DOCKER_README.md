# 🐳 Docker Setup - Acme Orchestrator

Este projeto inclui configurações Docker completas para desenvolvimento e produção.

## 📁 Arquivos Criados

- `scripts/Dockerfile.redis` - Redis básico para desenvolvimento
- `scripts/Dockerfile` - Aplicação completa com Oracle Instant Client
- `docker-compose.dev.yml` - Configuração para desenvolvimento
- `docker-compose.prod.yml` - Configuração para produção
- `scripts/` - Scripts de automação e Dockerfiles
- `.dockerignore` - Otimização de build

## 🚀 Início Rápido

### Desenvolvimento

```bash
# Linux/Mac
./scripts/docker-dev.sh

# Windows PowerShell
.\scripts\docker-dev.ps1

# Ou manualmente
docker-compose -f docker-compose.dev.yml up --build
```

### Produção

```bash
# 1. Configurar variáveis de ambiente
cp env.example .env
# Editar .env com suas configurações

# 2. Iniciar
# Linux/Mac
./scripts/docker-prod.sh

# Windows PowerShell
.\scripts\docker-prod.ps1

# Ou manualmente
docker-compose -f docker-compose.prod.yml up --build -d
```

## 📊 Serviços

### Desenvolvimento
- **Redis**: `localhost:6379`
- **API**: `localhost:3000`
- **Volumes**: Hot-reload habilitado

### Produção
- **Redis**: `localhost:6379`
- **API**: `localhost:3000`
- **Restart**: Automático
- **Logs**: Persistente

## 🛠️ Comandos Úteis

```bash
# Ver logs
docker-compose -f docker-compose.prod.yml logs -f

# Parar serviços
docker-compose -f docker-compose.prod.yml down

# Rebuild
docker-compose -f docker-compose.prod.yml up --build

# Apenas Redis
docker build -f scripts/Dockerfile.redis -t acme-redis .
docker run -d -p 6379:6379 --name acme-redis acme-redis
```

## 🔧 Configuração

### Variáveis de Ambiente (.env)

```env
# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Oracle
ORACLE_USER=your_user
ORACLE_PASSWORD=your_password
ORACLE_CONNECT_STRING=localhost:1521/service

# API
PORT=3000
API_CADASTRO_URL=http://localhost:8080

# IILEX
IILEX_URL=http://localhost:8081
IILEX_USERNAME=admin
IILEX_PASSWORD=admin
```

## 📋 Estrutura

```
iilex-orchestrator/
├── docker-compose.dev.yml    # Desenvolvimento
├── docker-compose.prod.yml   # Produção
├── scripts/
│   ├── Dockerfile           # Aplicação completa
│   ├── Dockerfile.redis     # Redis básico
│   ├── docker-dev.sh        # Script Linux/Mac dev
│   ├── docker-prod.sh       # Script Linux/Mac prod
│   ├── docker-dev.ps1       # Script Windows dev
│   └── docker-prod.ps1      # Script Windows prod
└── .dockerignore            # Otimização
```

## 🔍 Troubleshooting

### Redis não conecta
```bash
# Verificar se Redis está rodando
docker ps | grep redis

# Testar conexão
docker exec -it acme-redis redis-cli ping
```

### Oracle não conecta
```bash
# Verificar logs
docker-compose logs iilex-orchestrator

# Verificar variáveis de ambiente
docker-compose exec iilex-orchestrator env | grep ORACLE
```

### Porta já em uso
```bash
# Parar todos os containers
docker-compose down

# Verificar portas
netstat -tulpn | grep :3000
netstat -tulpn | grep :6379
```

## 🎯 Próximos Passos

1. **Configure o .env** com suas credenciais
2. **Teste em desenvolvimento** primeiro
3. **Ajuste configurações** conforme necessário
4. **Deploy em produção**

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs: `docker-compose logs`
2. Confirme configurações no `.env`
3. Teste conectividade: `docker exec -it container ping host` 