window.FINANCEPLAY_DATA = {
  titles: {
    dashboard: [
      'Seu espaço de aprendizado',
      'Conhecimento é o primeiro investimento.'
    ],
    aprender: [
      'Central de aprendizado',
      'Aprenda conceitos financeiros no seu ritmo.'
    ],
    juros: [
      'Laboratório de juros compostos',
      'Faça uma simulação e entenda o efeito do tempo.'
    ],
    ia: [
      'FinancePlay IA',
      'Pergunte, descubra e aprenda conceitos financeiros.'
    ],
    quiz: [
      'Quizzes e desafios',
      'Teste seus conhecimentos de maneira interativa.'
    ]
  },

  lessons: [
    {
      id: 'inflacao',
      title: 'O que é inflação?',
      tag: 'Economia · 2 min',
      body: 'Inflação é o aumento generalizado dos preços de bens e serviços ao longo do tempo. Quando os preços sobem, a mesma quantia de dinheiro tende a comprar menos, reduzindo seu poder de compra.',
      actionLabel: 'Perguntar à IA',
      actionPage: 'ia',
      actionAsk: 'O que é inflação?'
    },
    {
      id: 'investimento',
      title: 'O que é investimento?',
      tag: 'Fundamentos · 2 min',
      body: 'Investir é aplicar recursos com expectativa de obter retorno no futuro, equilibrando três pilares: rentabilidade esperada, risco e liquidez (facilidade de resgate).',
      actionLabel: 'Simular na calculadora',
      actionPage: 'juros'
    },
    {
      id: 'renda-fixa',
      title: 'O que é renda fixa?',
      tag: 'Produtos · 3 min',
      body: 'É uma categoria em que as regras de remuneração são conhecidas no momento da aplicação. O retorno pode ser prefixado, pós-fixado (como atrelado ao CDI/Selic) ou híbrido (juros + IPCA).',
      actionLabel: 'Perguntar à IA',
      actionPage: 'ia',
      actionAsk: 'O que é renda fixa?'
    },
    {
      id: 'renda-variavel',
      title: 'O que é renda variável?',
      tag: 'Produtos · 3 min',
      body: 'É uma categoria em que os preços e retornos oscilam conforme condições de mercado, resultados de empresas e expectativas econômicas. Não há garantia de retorno.',
      actionLabel: 'Perguntar à IA',
      actionPage: 'ia',
      actionAsk: 'O que são ações?'
    },
    {
      id: 'tesouro-direto',
      title: 'O que é Tesouro Direto?',
      tag: 'Renda Fixa · 3 min',
      body: 'É um programa do Tesouro Nacional que permite a pessoas físicas investir em títulos públicos federais pela internet, por meio de instituições financeiras habilitadas.',
      actionLabel: 'Perguntar à IA',
      actionPage: 'ia',
      actionAsk: 'O que é Tesouro Direto?'
    },
    {
      id: 'diversificacao',
      title: 'O que é diversificação?',
      tag: 'Estratégia · 2 min',
      body: 'É distribuir os investimentos entre diferentes ativos, prazos ou classes para evitar concentrar todo o risco em uma única opção. Diversificar ajuda a gerenciar riscos, mas não os elimina.',
      actionLabel: 'Testar nos quizzes',
      actionPage: 'quiz'
    }
  ],

  challenges: [
    {
      id: 'fundamentos',
      title: 'Desafio 1: Fundamentos e Inflação',
      shortTitle: '1. Fundamentos',
      description: 'Entenda conceitos essenciais como inflação, poder de compra e reserva de emergência.',
      questions: [
        {
          q: 'O que é inflação?',
          o: [
            'Aumento generalizado dos preços',
            'Queda de todos os salários',
            'Aumento do valor de uma única ação',
            'Dinheiro guardado no banco'
          ],
          a: 0,
          e: 'Inflação é o aumento generalizado dos preços de bens e serviços ao longo do tempo, reduzindo o poder de compra.'
        },
        {
          q: 'Quando a inflação fica acima do rendimento de uma aplicação, o que acontece com o poder de compra?',
          o: [
            'Aumenta na mesma proporção',
            'Permanece exatamente igual',
            'Diminui, pois os preços subiram mais que o rendimento',
            'Dobra automaticamente no final do ano'
          ],
          a: 2,
          e: 'Se o dinheiro rende menos que a inflação, o ganho real é negativo e ele passa a comprar menos coisas.'
        },
        {
          q: 'Qual é o principal objetivo da reserva de emergência?',
          o: [
            'Buscar o maior retorno possível com alto risco',
            'Garantir dinheiro disponível com segurança para imprevistos',
            'Substituir a aposentadoria de longo prazo',
            'Comprar ações em momentos de euforia'
          ],
          a: 1,
          e: 'A reserva de emergência prioriza segurança e liquidez imediata para cobrir imprevistos sem precisar se endividar.'
        },
        {
          q: 'O que significa "liquidez" em um investimento?',
          o: [
            'A taxa máxima de imposto cobrada no resgate',
            'A garantia de lucro acima da bolsa',
            'A facilidade e rapidez de transformar o ativo em dinheiro disponível',
            'O prazo mínimo de carência de 10 anos'
          ],
          a: 2,
          e: 'Alta liquidez significa conseguir resgatar ou vender o investimento rapidamente sem perda significativa de valor.'
        }
      ]
    },
    {
      id: 'renda-fixa',
      title: 'Desafio 2: Renda Fixa e Variável',
      shortTitle: '2. Renda Fixa & Variável',
      description: 'Diferencie regras de remuneração, Tesouro Direto, CDB e ações.',
      questions: [
        {
          q: 'O que caracteriza a renda fixa?',
          o: [
            'Não existe nenhum risco',
            'A remuneração segue regras definidas',
            'O preço sobe todos os dias',
            'Só pode ser comprada por empresas'
          ],
          a: 1,
          e: 'Na renda fixa, as regras de remuneração são conhecidas na aplicação, mas ainda existem riscos de crédito, mercado e liquidez.'
        },
        {
          q: 'O que é o Tesouro Direto?',
          o: [
            'Uma bolsa de criptomoedas',
            'Uma conta corrente gratuita',
            'Um programa de compra de títulos públicos federais',
            'Um fundo imobiliário de shoppings'
          ],
          a: 2,
          e: 'O Tesouro Direto permite que pessoas físicas invistam em títulos públicos emitidos pelo governo federal.'
        },
        {
          q: 'O que representa uma ação na bolsa de valores?',
          o: [
            'Um empréstimo sem risco garantido pelo governo',
            'Uma pequena parcela do capital social de uma empresa',
            'Uma taxa básica de juros definida pelo Banco Central',
            'Um seguro obrigatório contra inflação'
          ],
          a: 1,
          e: 'Ao comprar uma ação, o investidor adquire uma fração da empresa e passa a estar sujeito às oscilações do mercado.'
        },
        {
          q: 'Qual é o papel da taxa Selic na economia brasileira?',
          o: [
            'É a taxa básica de juros que influencia crédito e investimentos',
            'É um imposto cobrado sobre transferências bancárias',
            'É o índice oficial de preços de supermercados',
            'É uma multa aplicada por atraso em boletos'
          ],
          a: 0,
          e: 'A Selic é a taxa básica de juros definida pelo Banco Central e serve de referência para diversas taxas da economia.'
        }
      ]
    },
    {
      id: 'estrategia',
      title: 'Desafio 3: Juros e Estratégia',
      shortTitle: '3. Juros & Estratégia',
      description: 'Domine juros compostos, diversificação e pensamento de longo prazo.',
      questions: [
        {
          q: 'O que são juros compostos?',
          o: [
            'Juros calculados apenas sobre o valor inicial',
            'Uma taxa cobrada uma única vez',
            'Juros calculados sobre o saldo acumulado',
            'Um tipo de imposto anual'
          ],
          a: 2,
          e: 'Nos juros compostos, os rendimentos de cada período passam a integrar a base de cálculo dos próximos juros.'
        },
        {
          q: 'Em uma simulação de longo prazo, o que costuma potencializar os juros compostos?',
          o: [
            'Resgatar todos os rendimentos todo mês',
            'Tempo + constância nos aportes',
            'Concentrar tudo em um ativo desconhecido',
            'Ignorar taxas e inflação'
          ],
          a: 1,
          e: 'Aportes regulares somados a um horizonte maior de tempo dão espaço para o efeito exponencial dos juros compostos.'
        },
        {
          q: 'O que é diversificação?',
          o: [
            'Colocar tudo em um único ativo',
            'Distribuir recursos entre diferentes investimentos',
            'Investir sem pesquisar os riscos',
            'Eliminar totalmente a chance de perdas'
          ],
          a: 1,
          e: 'Diversificar distribui a exposição entre diferentes ativos. Isso reduz a concentração de risco, mas não elimina perdas.'
        },
        {
          q: 'Por que comparar retorno nominal com inflação é importante?',
          o: [
            'Porque mostra quanto o patrimônio cresceu em poder de compra real',
            'Porque a inflação sempre dobra o rendimento líquido',
            'Porque dispensa o cálculo de impostos',
            'Porque só importa para quem investe em imóveis'
          ],
          a: 0,
          e: 'O ganho real desconta a inflação do período, revelando se o dinheiro realmente aumentou sua capacidade de compra.'
        }
      ]
    }
  ],

  knowledgeBase: [
    {
      keywords: ['infla', 'ipca', 'precos', 'poder de compra'],
      title: 'Inflação e IPCA',
      text: 'Inflação é o aumento generalizado dos preços ao longo do tempo (no Brasil, medida principalmente pelo IPCA). Quando os preços sobem, o poder de compra do dinheiro diminui caso seus rendimentos não acompanhem essa alta.'
    },
    {
      keywords: ['renda fixa', 'prefixado', 'pos-fixado', 'hibrido'],
      title: 'Renda Fixa',
      text: 'Renda fixa é uma categoria em que as regras de remuneração são definidas no momento da aplicação (prefixada, pós-fixada ou híbrida). Isso não significa ausência de risco: crédito, liquidez e oscilação antes do vencimento ainda importam.'
    },
    {
      keywords: ['juros compostos', 'juros simples', 'juros sobre juros', 'juros'],
      title: 'Juros Compostos',
      text: 'Nos juros compostos, os rendimentos de cada período entram no saldo para o cálculo dos juros seguintes (“juros sobre juros”). Já nos juros simples, a taxa incide apenas sobre o valor aplicado inicialmente.'
    },
    {
      keywords: ['tesouro direto', 'tesouro', 'titulo publico', 'titulos publicos'],
      title: 'Tesouro Direto',
      text: 'O Tesouro Direto é um programa do governo federal que permite a pessoas físicas comprar títulos públicos pela internet. Cada título (Tesouro Selic, Prefixado ou IPCA+) tem prazo, regra de rendimento e comportamento próprios.'
    },
    {
      keywords: ['selic', 'taxa basica', 'cdi'],
      title: 'Selic e CDI',
      text: 'A Selic é a taxa básica de juros da economia brasileira, definida pelo Banco Central. O CDI acompanha de perto a Selic e serve como principal referência de rentabilidade para CDBs e fundos de renda fixa.'
    },
    {
      keywords: ['diversifica', 'carteira', 'risco'],
      title: 'Diversificação',
      text: 'Diversificação é distribuir seus recursos entre diferentes ativos e classes de investimento para evitar depender de uma única fonte de retorno. Ela ajuda a reduzir a concentração de risco, mas não elimina a possibilidade de perdas.'
    },
    {
      keywords: ['reserva', 'emergencia', 'liquidez'],
      title: 'Reserva de Emergência e Liquidez',
      text: 'A reserva de emergência é um valor separado para imprevistos (como despesas médicas ou perda de renda). Por isso, costuma ficar em aplicações de baixo risco e alta liquidez, fáceis de resgatar rapidamente.'
    },
    {
      keywords: ['cdb', 'fgc', 'banco'],
      title: 'CDB e FGC',
      text: 'CDB (Certificado de Depósito Bancário) é um título emitido por bancos para captar recursos. Muitos CDBs contam com cobertura do FGC (Fundo Garantidor de Créditos) dentro das regras e limites vigentes.'
    },
    {
      keywords: ['acao', 'acoes', 'renda variavel', 'bolsa', 'fii'],
      title: 'Ações e Renda Variável',
      text: 'Uma ação representa uma pequena fração do capital de uma empresa negociada em bolsa. Na renda variável, os preços oscilam diariamente conforme resultados e expectativas do mercado, sem garantia de retorno.'
    },
    {
      keywords: ['investimento', 'investir', 'comecar'],
      title: 'Conceito de Investimento',
      text: 'Investir é aplicar recursos hoje esperando retorno no futuro. Antes de escolher qualquer produto, vale observar três pontos: objetivo de prazo, liquidez necessária e tolerância a risco.'
    }
  ]
};
