/* Dinners Pizza — dados do cardápio (edite aqui para atualizar pratos e preços) */
(function () {
  const size = (id, label, detail, price) => ({ id, label, detail, price });
  const extra = (id, label, desc, price) => ({ id, label, desc, price });

  const CATEGORIES = [
    { id: 'destaques', label: 'Destaques', icon: 'sparkle', heading: 'Destaques da casa', caption: 'Os favoritos de quem já é de casa' },
    { id: 'pizzas', label: 'Pizzas', icon: 'pizza', heading: 'Pizzas artesanais', cardWord: 'pizza', tintA: '#F4C8B6', tintB: '#FAE2D6', caption: 'Fermentação natural de 48h, assadas no forno a lenha' },
    { id: 'massas', label: 'Massas', icon: 'pasta', heading: 'Massas frescas', cardWord: 'massa', tintA: '#F1D596', tintB: '#FAEBC8', caption: 'Massas feitas à mão todos os dias, do zero' },
    { id: 'entradas', label: 'Entradas', icon: 'bread', heading: 'Para começar', cardWord: 'entrada', tintA: '#D3DDBE', tintB: '#EDF1E0', caption: 'Petiscos e pães para abrir o apetite e dividir' },
    { id: 'saladas', label: 'Saladas', icon: 'leaf', heading: 'Saladas da horta', cardWord: 'salada', tintA: '#C4D9B8', tintB: '#E6F0DE', caption: 'Folhas frescas e ingredientes da estação' },
    { id: 'sobremesas', label: 'Sobremesas', icon: 'cake', heading: 'Sobremesas', cardWord: 'doce', tintA: '#EAC5CF', tintB: '#F9E4E9', caption: 'O final feliz que a sua refeição merece' },
    { id: 'bebidas', label: 'Bebidas', icon: 'cup', heading: 'Bebidas', cardWord: 'bebida', tintA: '#D9CEE8', tintB: '#F0E9F7', caption: 'Para acompanhar — com e sem álcool' }
  ];

  const PRODUCTS = [
    /* ───────── PIZZAS ───────── */
    {
      id: 'pizza-margherita', name: 'Pizza Margherita', category: 'pizzas', word: 'margherita',
      itemLabel: 'Pizza artesanal', badge: 'Mais pedido', badgeTone: 'terracotta', featured: true,
      description: 'Molho de tomate italiano, muçarela de búfala, manjericão fresco e fio de azeite extravirgem. Assada no forno a lenha por 90 segundos.',
      ingredients: ['tomato', 'cheese', 'basil'], summary: 'Tomate · Búfala · Manjericão',
      serves: 'Serve 2 a 3 pessoas', prep: '25–35 min',
      sizes: [size('p', 'Pequena', '4 fatias · 25 cm', 48), size('m', 'Média', '6 fatias · 30 cm', 58), size('g', 'Grande', '8 fatias · 35 cm', 68)],
      extras: [extra('borda', 'Borda de catupiry', 'Recheio cremoso até a última mordida', 8), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 14), extra('azeitona', 'Azeitonas pretas', 'Sem caroço, ao naturel', 5), extra('oregano', 'Orégano da horta', 'Um toque perfumado por cima', 2)],
      note: null
    },
    {
      id: 'pizza-diavola', name: 'Pizza Diavola', category: 'pizzas', word: 'diavola',
      itemLabel: 'Pizza artesanal', badge: 'Picante', badgeTone: 'terracotta', featured: false,
      description: 'Salame picante artesanal, muçarela, mel de flor de laranjeira, flocos de pimenta calabresa e manjericão fresco.',
      ingredients: ['tomato', 'cheese', 'chili', 'basil'], summary: 'Salame picante · Mel · Pimenta',
      serves: 'Serve 2 a 3 pessoas', prep: '25–35 min',
      sizes: [size('p', 'Pequena', '4 fatias · 25 cm', 54), size('m', 'Média', '6 fatias · 30 cm', 64), size('g', 'Grande', '8 fatias · 35 cm', 74)],
      extras: [extra('borda', 'Borda de catupiry', 'Recheio cremoso até a última mordida', 8), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 14), extra('mel', 'Mel picante', 'Mel de laranjeira com pimenta', 4), extra('cebola', 'Cebola roxa caramelizada', 'Agridoce, feita lentamente', 5)],
      note: null
    },
    {
      id: 'pizza-bosque', name: 'Pizza Bosque', category: 'pizzas', word: 'bosque',
      itemLabel: 'Pizza artesanal', badge: 'Vegetariana', badgeTone: 'green', featured: false,
      description: 'Base branca de muçarela, cogumelos salteados no alho, tomate assado, rúcula fresca e lascas de parmesão.',
      ingredients: ['mushroom', 'cheese', 'tomato', 'basil'], summary: 'Cogumelos · Tomate · Rúcula',
      serves: 'Serve 2 a 3 pessoas', prep: '25–35 min',
      sizes: [size('p', 'Pequena', '4 fatias · 25 cm', 52), size('m', 'Média', '6 fatias · 30 cm', 62), size('g', 'Grande', '8 fatias · 35 cm', 72)],
      extras: [extra('borda', 'Borda de catupiry', 'Recheio cremoso até a última mordida', 8), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 14), extra('cogumelos', 'Cogumelos extras', 'Shimeji e paris salteados', 6), extra('ovo', 'Ovo caipira', 'Gema mole, cozido no forno', 4)],
      note: null
    },
    {
      id: 'pizza-horta', name: 'Pizza da Horta', category: 'pizzas', word: 'horta',
      itemLabel: 'Pizza artesanal', badge: null, badgeTone: null, featured: false,
      description: 'Ricota temperada com ervas, muçarela, manjericão fresco, azeite de ervas da casa e pimenta-do-reino moída na hora.',
      ingredients: ['cheese', 'basil', 'olive', 'garlic'], summary: 'Ricota · Manjericão · Azeite de ervas',
      serves: 'Serve 2 a 3 pessoas', prep: '25–35 min',
      sizes: [size('p', 'Pequena', '4 fatias · 25 cm', 50), size('m', 'Média', '6 fatias · 30 cm', 60), size('g', 'Grande', '8 fatias · 35 cm', 70)],
      extras: [extra('borda', 'Borda de catupiry', 'Recheio cremoso até a última mordida', 8), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 14), extra('tomate', 'Tomate confit', 'Assado lentamente com ervas', 6), extra('rucula', 'Rúcula fresca', 'Colhida no dia, bem generosa', 4)],
      note: null
    },

    /* ───────── MASSAS ───────── */
    {
      id: 'massa-ravioli', name: 'Ravioli de Ricota & Sálvia', category: 'massas', word: 'ravioli',
      itemLabel: 'Massa fresca', badge: 'Feito à mão', badgeTone: 'green', featured: true,
      description: 'Massa fresca recheada com ricota e limão-siciliano, finalizada com manteiga noisette, sálvia crocante e parmesão de 12 meses.',
      ingredients: ['cheese', 'lemon', 'basil', 'garlic'], summary: 'Ricota · Limão-siciliano · Sálvia',
      serves: 'Serve 1 pessoa', prep: '20–25 min',
      sizes: [size('indi', 'Individual', 'Prato farto para 1 pessoa', 58), size('dividir', 'Para dividir', 'Serve 2 pessoas com folga', 96)],
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 6), extra('salvia', 'Sálvia crocante', 'Folhas fritas na manteiga', 4)],
      note: null
    },
    {
      id: 'massa-funghi', name: 'Tagliatelle ai Funghi', category: 'massas', word: 'funghi',
      itemLabel: 'Massa fresca', badge: null, badgeTone: null, featured: false,
      description: 'Massa fresca envolta em creme de parmesão, cogumelos salteados no alho e tomilho fresco da nossa horta.',
      ingredients: ['mushroom', 'cheese', 'garlic', 'basil'], summary: 'Cogumelos · Parmesão · Tomilho',
      serves: 'Serve 1 pessoa', prep: '20–25 min',
      sizes: [size('indi', 'Individual', 'Prato farto para 1 pessoa', 54), size('dividir', 'Para dividir', 'Serve 2 pessoas com folga', 92)],
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 6), extra('cogumelos', 'Cogumelos extras', 'Shimeji e paris salteados', 8)],
      note: null
    },
    {
      id: 'massa-arrabbiata', name: "Penne all'Arrabbiata", category: 'massas', word: 'arrabbiata',
      itemLabel: 'Massa fresca', badge: 'Picante', badgeTone: 'terracotta', featured: false,
      description: 'Penne ao molho de tomate San Marzano, alho dourado, pimenta calabresa e manjericão fresco. Simples, intenso e apaixonante.',
      ingredients: ['tomato', 'garlic', 'chili', 'basil'], summary: 'Tomate · Alho · Pimenta calabresa',
      serves: 'Serve 1 pessoa', prep: '20–25 min',
      sizes: [size('indi', 'Individual', 'Prato farto para 1 pessoa', 46), size('dividir', 'Para dividir', 'Serve 2 pessoas com folga', 78)],
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('frango', 'Frango grelhado', 'Filé de coxa marinado com ervas', 14), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 6)],
      note: null
    },
    {
      id: 'massa-nonna', name: 'Fettuccine da Nonna', category: 'massas', word: 'nonna',
      itemLabel: 'Massa fresca', badge: null, badgeTone: null, featured: false,
      description: 'Fettuccine fresco ao creme de parmesão, cogumelos salteados, pimenta-do-reino e um punhado generoso de ervas da horta.',
      ingredients: ['mushroom', 'cheese', 'garlic', 'basil'], summary: 'Creme de parmesão · Cogumelos · Ervas',
      serves: 'Serve 1 pessoa', prep: '20–25 min',
      sizes: [size('indi', 'Individual', 'Prato farto para 1 pessoa', 52), size('dividir', 'Para dividir', 'Serve 2 pessoas com folga', 88)],
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 6), extra('frango', 'Frango grelhado', 'Filé de coxa marinado com ervas', 14)],
      note: null
    },
    {
      id: 'massa-vongole', name: 'Spaghetti alle Vongole', category: 'massas', word: 'vongole',
      itemLabel: 'Massa fresca', badge: 'Novo', badgeTone: 'butter', featured: false,
      description: 'Spaghetti al dente com vôngoles frescos, alho, vinho branco, azeite extravirgem, salsinha e raspas de limão-siciliano.',
      ingredients: ['lemon', 'garlic', 'olive', 'basil'], summary: 'Vôngoles · Vinho branco · Limão',
      serves: 'Serve 1 pessoa', prep: '25–30 min',
      sizes: [size('indi', 'Individual', 'Prato farto para 1 pessoa', 72), size('dividir', 'Para dividir', 'Serve 2 pessoas com folga', 118)],
      extras: [extra('camarao', 'Camarões extras', 'Camarões rosa salteados no alho', 18), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 6), extra('pimenta', 'Pimenta calabresa', 'Um toque de ardência no azeite', 2)],
      note: 'Contém crustáceos e glúten.'
    },

    /* ───────── ENTRADAS ───────── */
    {
      id: 'entrada-bruschetta', name: 'Bruschetta al Pomodoro', category: 'entradas', word: 'bruschetta',
      itemLabel: 'Entrada', badge: 'Para dividir', badgeTone: 'green', featured: true,
      description: 'Pão de fermentação natural tostado no forno a lenha, tomate marinado, alho, manjericão e azeite extravirgem. Quatro fatias generosas.',
      ingredients: ['tomato', 'garlic', 'basil', 'olive'], summary: 'Tomate · Alho · Manjericão',
      serves: 'Ideal para 2 pessoas', prep: '10–15 min', sizes: null,
      price: 28,
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('anchova', 'Anchova artesanal', 'Filés em azeite, bem delicados', 8), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 5)],
      note: null
    },
    {
      id: 'entrada-focaccia', name: 'Focaccia Rustica', category: 'entradas', word: 'focaccia',
      itemLabel: 'Entrada', badge: null, badgeTone: null, featured: false,
      description: 'Focaccia de fermentação lenta com alecrim, flor de sal e azeite extravirgem, servida morna com azeite de ervas da casa.',
      ingredients: ['olive', 'basil', 'garlic', 'wheat'], summary: 'Alecrim · Flor de sal · Azeite de ervas',
      serves: 'Ideal para 2 a 3 pessoas', prep: '12–18 min', sizes: null,
      price: 32,
      extras: [extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('azeite', 'Azeite de ervas', 'Para mergulhar sem pressa', 4), extra('parmesao', 'Parmesão extra', 'Lascas de parmesão de 12 meses', 5)],
      note: null
    },

    /* ───────── SALADAS ───────── */
    {
      id: 'salada-horta', name: 'Salada da Horta', category: 'saladas', word: 'horta',
      itemLabel: 'Salada', badge: 'Da estação', badgeTone: 'green', featured: true,
      description: 'Folhas da estação, abacate, ovo caipira, grão-de-bico crocante, cenoura, repolho roxo, beterraba e molho cremoso de ervas.',
      ingredients: ['basil', 'lemon', 'garlic', 'olive'], summary: 'Folhas · Abacate · Grão-de-bico',
      serves: 'Serve 1 a 2 pessoas', prep: '10–15 min',
      sizes: [size('indi', 'Individual', 'Porção caprichada para 1 pessoa', 42), size('dividir', 'Para dividir', 'Tigela grande para 2 pessoas', 68)],
      extras: [extra('frango', 'Frango grelhado', 'Filé de coxa marinado com ervas', 14), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('ovo', 'Ovo caipira extra', 'Cozido com gema cremosa', 4)],
      note: null
    },
    {
      id: 'salada-citrica', name: 'Salada Cítrica', category: 'saladas', word: 'cítrica',
      itemLabel: 'Salada', badge: null, badgeTone: null, featured: false,
      description: 'Mix de folhas, laranja, manga, pepino, cebola roxa, castanhas tostadas e vinagrete agridoce de maracujá.',
      ingredients: ['orange', 'basil', 'olive', 'lemon'], summary: 'Laranja · Manga · Castanhas',
      serves: 'Serve 1 a 2 pessoas', prep: '10–15 min',
      sizes: [size('indi', 'Individual', 'Porção caprichada para 1 pessoa', 44), size('dividir', 'Para dividir', 'Tigela grande para 2 pessoas', 72)],
      extras: [extra('frango', 'Frango grelhado', 'Filé de coxa marinado com ervas', 14), extra('burrata', 'Burrata fresca', 'Dose extra de 80 g, super cremosa', 12), extra('castanhas', 'Castanhas extras', 'Tostadas na hora, bem crocantes', 5)],
      note: 'Contém castanhas (castanha-de-caju e castanha-do-pará).'
    },

    /* ───────── SOBREMESAS ───────── */
    {
      id: 'doce-tiramisu', name: 'Tiramisù da Casa', category: 'sobremesas', word: 'tiramisù',
      itemLabel: 'Sobremesa', badge: 'Favorito', badgeTone: 'terracotta', featured: true,
      description: 'Biscoito champagne embebido em café coado na hora, creme leve de mascarpone, cacau amargo e uma pitada de flor de sal.',
      ingredients: ['coffee', 'cheese', 'chocolate'], summary: 'Café coado · Mascarpone · Cacau',
      serves: 'Porção individual', prep: '5 min', sizes: null,
      price: 28,
      extras: [extra('calda', 'Calda de café', 'Para quem gosta de amargo', 3), extra('chocolate', 'Chocolate extra', 'Raspas de chocolate 70%', 4), extra('biscoito', 'Biscoito extra', 'Um par a mais, para mergulhar', 3)],
      note: 'Contém glúten, leite e derivados. Não contém álcool.'
    },
    {
      id: 'doce-brownie', name: 'Brownie com Flor de Sal', category: 'sobremesas', word: 'brownie',
      itemLabel: 'Sobremesa', badge: null, badgeTone: null, featured: false,
      description: 'Brownie de chocolate 70% com pedaços de nozes, ganache cremosa por cima e flor de sal para equilibrar o doce.',
      ingredients: ['chocolate', 'coffee', 'wheat'], summary: 'Chocolate 70% · Nozes · Flor de sal',
      serves: 'Porção individual', prep: '5 min', sizes: null,
      price: 26,
      extras: [extra('sorvete', 'Bola de sorvete de creme', 'Baunilha bourbon, bem cremosa', 8), extra('calda', 'Calda quente de chocolate', 'Meio amargo, servida à parte', 4), extra('nozes', 'Nozes extras', 'Tostadas e picadas', 5)],
      note: 'Contém glúten, leite e derivados e castanhas (nozes).'
    },
    {
      id: 'doce-pannacotta', name: 'Panna Cotta de Frutas Vermelhas', category: 'sobremesas', word: 'panna cotta',
      itemLabel: 'Sobremesa', badge: null, badgeTone: null, featured: false,
      description: 'Creme sedoso de baunilha bourbon com calda de frutas vermelhas e manjericão fresco. Leve e perfumada.',
      ingredients: ['strawberry', 'basil', 'cheese'], summary: 'Baunilha · Frutas vermelhas · Manjericão',
      serves: 'Porção individual', prep: '5 min', sizes: null,
      price: 24,
      extras: [extra('frutas', 'Frutas vermelhas extras', 'Morangos e frutas da estação', 5), extra('maracuja', 'Calda de maracujá', 'Azedinha, feita na casa', 4), extra('granola', 'Granola da casa', 'Crocante, com castanhas e mel', 4)],
      note: 'Contém leite e derivados.'
    },

    /* ───────── BEBIDAS ───────── */
    {
      id: 'bebida-spritz', name: 'Spritz Manjericão', category: 'bebidas', word: 'spritz',
      itemLabel: 'Aperitivo', badge: 'Assinatura', badgeTone: 'terracotta', featured: true,
      description: 'Aperitivo leve e cítrico com espumante brut, laranja, soda e xarope de manjericão da nossa horta. Servido bem gelado, com gelo grande.',
      ingredients: ['orange', 'basil', 'lemon'], summary: 'Laranja · Espumante brut · Manjericão',
      serves: 'Taça de 300 ml', prep: '5–8 min',
      sizes: [size('taca', 'Taça', '300 ml · bem gelada', 34), size('jarra', 'Jarra', '900 ml · serve 3 pessoas', 86)],
      extras: [extra('mocktail', 'Versão sem álcool', 'Mocktail com água tônica e soda', 0), extra('laranja', 'Laranja desidratada', 'Para perfumar ainda mais', 2), extra('dose', 'Dose extra de espumante', 'Para deixar a tarde mais animada', 8)],
      note: 'Contém álcool. Venda proibida para menores de 18 anos.'
    },
    {
      id: 'bebida-cha', name: 'Chá Gelado de Hibisco', category: 'bebidas', word: 'hibisco',
      itemLabel: 'Bebida', badge: null, badgeTone: null, featured: false,
      description: 'Infusão gelada de hibisco, gengibre, limão e hortelã, levemente adoçada com mel da casa. Refrescante e sem álcool.',
      ingredients: ['lemon', 'basil', 'strawberry'], summary: 'Hibisco · Gengibre · Limão',
      serves: 'Copo de 400 ml', prep: '5 min',
      sizes: [size('copo', 'Copo', '400 ml · muito gelado', 16), size('jarra', 'Jarra', '1 litro · serve 3 pessoas', 28)],
      extras: [extra('gengibre', 'Gengibre extra', 'Raspas frescas para um leve ardor', 2), extra('mel', 'Mel da casa', 'Mais um toque de doçura', 2), extra('limao', 'Limão extra', 'Uma rodela a mais', 1)],
      note: null
    },
    {
      id: 'bebida-limonada', name: 'Limonada de Capim-Limão', category: 'bebidas', word: 'limonada',
      itemLabel: 'Bebida', badge: null, badgeTone: null, featured: false,
      description: 'Limão-taiti espremido na hora, capim-limão, hortelã e água com gás. Ácida na medida, sem açúcar adicionado.',
      ingredients: ['lemon', 'basil', 'olive'], summary: 'Limão · Capim-limão · Hortelã',
      serves: 'Copo de 400 ml', prep: '5 min',
      sizes: [size('copo', 'Copo', '400 ml · muito gelado', 18), size('jarra', 'Jarra', '1 litro · serve 3 pessoas', 32)],
      extras: [extra('gengibre', 'Toque de gengibre', 'Raspas frescas na hora', 2), extra('hibisco', 'Xarope de hibisco', 'Cor rosada e acidez delicada', 3), extra('acucar', 'Sem açúcar', 'Do jeito que você prefere', 0)],
      note: null
    },
    {
      id: 'bebida-cafe', name: 'Cappuccino da Casa', category: 'bebidas', word: 'cappuccino',
      itemLabel: 'Café', badge: null, badgeTone: null, featured: false,
      description: 'Espresso de torra média, leite vaporizado cremoso, cacau e canela em pó. Grãos de produtores mineiros, torrados toda semana.',
      ingredients: ['coffee', 'chocolate', 'wheat'], summary: 'Espresso · Leite vaporizado · Cacau',
      serves: 'Copo de 200 ml', prep: '5–8 min',
      sizes: [size('medio', 'Médio', '200 ml · receita clássica', 16), size('grande', 'Grande', '300 ml · pra tomar sem pressa', 20)],
      extras: [extra('vegetal', 'Leite vegetal', 'Aveia ou castanha, feito na casa', 4), extra('espresso', 'Dose extra de espresso', 'Para acordar de vez', 4), extra('calda', 'Calda de chocolate', 'Meio amargo, no fundo do copo', 3)],
      note: 'Contém leite e derivados. Contém glúten (aveia) na versão com leite vegetal.'
    }
  ];

  const HERO_SLIDES = [
    { productId: 'pizza-margherita', word: 'margherita', kicker: 'Do forno a lenha', tag: '48h de fermentação', category: 'Pizza artesanal · 6 fatias', heroNote: 'Molho de tomate italiano, muçarela de búfala e manjericão fresco.', priceFrom: 48, image: 'assets/img/pizza-margherita.webp', imgAlt: 'Pizza Margherita com muçarela de búfala e folhas de manjericão', tintA: '#F5C6AF', tintB: '#FAE0D2', wordColor: '#5A2A1B', ings: ['tomato', 'basil', 'cheese'] },
    { productId: 'massa-ravioli', word: 'ravioli', kicker: 'Massa fresca da casa', tag: 'Feito à mão hoje', category: 'Massa artesanal · para dividir', heroNote: 'Ricota cremosa, limão-siciliano, manteiga noisette e sálvia crocante.', priceFrom: 58, image: 'assets/img/massa-ravioli.webp', imgAlt: 'Ravioli dourado com sálvia crocante e parmesão', tintA: '#F0D18F', tintB: '#FAE9C4', wordColor: '#4C3A12', ings: ['cheese', 'lemon', 'mushroom'] },
    { productId: 'bebida-spritz', word: 'spritz', kicker: 'Para começar bem', tag: 'Assinatura da casa', category: 'Aperitivo · taça 300 ml', heroNote: 'Espumante brut, laranja, soda e xarope de manjericão da horta.', priceFrom: 34, image: 'assets/img/bebida-spritz.webp', imgAlt: 'Spritz laranja servido em taça de vinho com gelo', tintA: '#EDC1D7', tintB: '#F7E1EC', wordColor: '#5A2140', ings: ['orange', 'basil', 'lemon'] }
  ];

  window.MENU_CATEGORIES = CATEGORIES;
  window.MENU_PRODUCTS = PRODUCTS;
  window.HERO_SLIDES = HERO_SLIDES;
})();
