# Execução de código no CodeQuest

O editor chama a Edge Function `execute-code`. Ela exige uma sessão autenticada, valida linguagem e tamanho do código e encaminha a execução para um serviço Piston configurado no servidor.

## Estado atual

- A Edge Function `execute-code` está implantada no projeto Supabase.
- O cliente do editor usa `supabase.functions.invoke`, portanto a sessão do usuário é enviada pelo SDK.
- O executor externo ainda não está conectado. Enquanto `PISTON_API_URL` não estiver definido nos secrets das Edge Functions, a função responde HTTP 503 com uma mensagem clara.
- Não coloque URL privada, token ou chave de executor em variáveis `VITE_*`, no frontend ou no Git.

## Conectar o executor

O Piston público exige autorização desde 15/02/2026. Para um projeto que não tenha acesso autorizado, a alternativa indicada pelo próprio projeto é hospedar uma instância própria. Consulte a documentação oficial antes de decidir sobre infraestrutura:

- https://github.com/engineer-man/piston
- https://piston.readthedocs.io/en/latest/api-v2/

Depois que uma instância Piston própria estiver disponível e protegida por HTTPS:

1. No painel do projeto Supabase, abra Edge Functions e os secrets do projeto.
2. Cadastre `PISTON_API_URL` com a URL base privada da instância, sem o sufixo `/api/v2`.
3. Não exponha o endpoint de administração do Piston à internet sem controles adequados.
4. Teste JavaScript, Python e C++ com programas pequenos, entrada padrão, erro de compilação e tempo excedido.

A Edge Function aplica limites de entrada de 20.000 caracteres, stdin de 4.000 caracteres, execução de 3 segundos, compilação de 10 segundos e limites de memória solicitados ao Piston. O servidor Piston também precisa manter seus limites de isolamento habilitados.

## Implantação da Edge Function

A função foi implantada diretamente no projeto Supabase com validação JWT habilitada. O código-fonte versionado está em `supabase/functions/execute-code/index.ts`.
