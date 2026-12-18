# Executor local do CodeQuest

Este guia prepara uma instância local do Piston para desenvolvimento. Ela não publica o executor na internet e não conecta automaticamente o GitHub Pages ao Supabase hospedado.

## Antes de começar

- Use apenas um computador próprio ou uma máquina virtual dedicada.
- Instale Docker Desktop e Git.
- O Piston precisa de permissões elevadas para criar os ambientes isolados. Por isso, não execute esse serviço em computador compartilhado ou de terceiros.
- Mantenha a API acessível somente em `127.0.0.1`. Não publique a porta 2000 na rede ou na internet: a API do Piston não oferece autenticação própria.

## Preparar o Piston

Consulte as instruções oficiais em https://github.com/engineer-man/piston.

No terminal, clone o projeto oficial:

```bash
git clone https://github.com/engineer-man/piston
cd piston
```

A documentação oficial oferece uma implantação Docker Compose. Antes de iniciar, confira o arquivo Compose e garanta que a porta publicada esteja limitada ao endereço local (`127.0.0.1:2000:2000`), não a todas as interfaces de rede. Se o arquivo publicar a porta em todas as interfaces, ajuste o mapeamento antes de iniciar.

Inicie a API:

```bash
docker compose up -d api
```

Instale as dependências do CLI oficial:

```bash
cd cli
npm install
cd ..
```

Consulte os pacotes de linguagens disponíveis:

```bash
node cli/index.js ppman list
```

Instale somente os runtimes necessários, usando os nomes e versões exibidos pelo próprio comando. Não presuma que uma linguagem está pronta antes de conferir a lista.

## Verificar a API local

Abra no navegador:

```
http://127.0.0.1:2000/api/v2/runtimes
```

A resposta deve ser uma lista JSON dos runtimes instalados. Confirme que JavaScript/Node.js, Python e C++ aparecem antes de testar programas.

## Limite importante da integração atual

O CodeQuest publicado usa uma Edge Function hospedada no Supabase. Essa função não consegue acessar `127.0.0.1` do seu computador. Portanto:

- Esta instância local serve para desenvolvimento e validação local.
- Não configure `PISTON_API_URL=http://127.0.0.1:2000` nos secrets do Supabase hospedado: esse endereço apontaria para o próprio ambiente do Supabase, não para seu computador.
- Para habilitar execução no site publicado, será necessário hospedar o executor em uma máquina/serviço dedicado, com HTTPS, controle de acesso na rede e limites de recursos. Só então a URL poderá ser cadastrada como secret `PISTON_API_URL` no Supabase.
- Nunca coloque URL privada, token ou chave em variáveis `VITE_*`, no frontend ou no Git.

## Referências

- Piston, instalação, API e requisitos: https://github.com/engineer-man/piston
- API v2: https://piston.readthedocs.io/en/latest/api-v2/
