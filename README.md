# nest-backend-boilerplate

*um boilerplate para backend com nest + minio + prisma + tdd pré-configurados*

Use esse repositório como template para seus projetos de backend em nest.

## Funcionalidades pré-configuradas:

- Criação de usuários com `POST /users/register`
- Login com `POST /auth/login`
- Verificação de tokens com `POST /auth/verify`
- Refresh de tokens com `POST /auth/refresh`
- Modulo de storage para MiniO
- Integração com PrismaORM
- Testes e2e e unitários

## O que ainda pode ser implementado:

- Documentação com swagger

## O que configurar?

Para funcionar completamente, você precisa seguir alguns passos:

### 1 - Criar arquivo .env

Para integrar corretamente com os demais serviços, algumas variáveis de ambiente devem ser configuradas. Use o arquivo `.env.template` como referência.

### 2 - Migrar os schemas para o banco de dados (postgres)

Use o comando: `npm run migrate-db`

### 3 - Configurar os secrets do repositório do Github (caso queira usar Github Actions)

Esse repositório possui um workflow que executa os testes a cada commit.

Acesse as configurações do repositório e adicione as variáveis da .env em `Secrets and variables > Actions`

