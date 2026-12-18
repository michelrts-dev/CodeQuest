# Executor em nuvem do CodeQuest

O CodeQuest foi projetado para funcionar pelo navegador. Você não precisa instalar Docker, Node.js, compiladores ou qualquer programa no computador para usar o site.

## Como a execução funciona

1. O editor envia o código e a entrada padrão (stdin) à Edge Function do Supabase.
2. O Supabase valida a sessão do usuário e aplica o limite de execuções.
3. A Edge Function encaminha o programa para um serviço remoto de execução isolada (Judge0).
4. O resultado volta ao console do CodeQuest.

O navegador não recebe chaves privadas do serviço de execução. A chave administrativa do Supabase permanece apenas no ambiente da Edge Function.

## Serviço de execução da versão alpha

A configuração padrão usa `https://ce.judge0.com`, com possibilidade de trocar o endereço por meio do secret `JUDGE0_API_URL` no Supabase.

A instância pública é compartilhada e pode apresentar fila, indisponibilidade ou limites variáveis. Ela serve para testes da versão alpha, não é uma garantia de disponibilidade para produção. Se o serviço mudar suas regras ou deixar de aceitar chamadas públicas, será necessário configurar um provedor remoto compatível.

Linguagens configuradas nesta versão:
- JavaScript, Node.js 22 (Judge0 language ID 102).
- Python 3.12 (Judge0 language ID 100).
- C++ GCC 14 (Judge0 language ID 105).

Limites enviados pelo gateway:
- Código: até 20.000 caracteres.
- Entrada padrão: até 4.000 caracteres.
- CPU: 2 segundos, com 1 segundo extra.
- Tempo de parede: 5 segundos.
- Memória: 128 MB.
- Limite de uso: 10 novas execuções por usuário por minuto.
- Saídas: limitadas a 12.000 caracteres.

## Privacidade e segurança

O código digitado é enviado ao serviço externo para compilação/execução. Não coloque senhas, tokens, dados pessoais ou código privado no editor. Use somente exercícios e programas de teste.

O serviço externo executa código não confiável em infraestrutura própria. O CodeQuest também valida a sessão e limita o uso, mas não controla a disponibilidade nem todas as políticas operacionais do provedor externo.

## Verificação

Depois de publicar a atualização, teste pelo site:
1. JavaScript: `console.log("CodeQuest iniciado!")`.
2. Python: `print("CodeQuest iniciado!")`.
3. C++: programa mínimo com `std::cout`.
4. Um programa que leia uma linha do stdin.
5. Um erro de sintaxe para conferir a mensagem de falha.
6. Uma chamada sem sessão autenticada, que deve ser recusada.

Não considere a execução aprovada apenas porque o botão respondeu. Confira o texto retornado no console.
