(() => {
  'use strict';

  // A larger budget or a special occasion cannot make an unrelated gift a match.
  const noMatch = Object.freeze({score: 0, text: ''});

  const scenarios = {
    close: {
      clues: [
        {id: 'on-the-move', label: 'В дороге'},
        {id: 'dim-light', label: 'В постели перед сном'},
        {id: 'at-table', label: 'За столом'},
      ],
      baselineHistory: 'Книги Маше уже дарили.',
      gifts: [
        {
          id: 'sleeve',
          title: 'Чехол для книги',
          photo: 'sleeve',
          alt: 'Тканевый чехол с бумажной книгой',
          price: 1100,
          historyLabel: 'чехол для книги',
          fit: {
            'on-the-move': {
              score: 5,
              text: 'Маша берёт книгу в дорогу. Чехол защитит обложку от ключей в сумке и сохранит уголки страниц.',
            },
            'dim-light': noMatch,
            'at-table': noMatch,
          },
          occasions: {
            birthday: {score: 1, text: 'Ко дню рождения можно вложить в чехол открытку с цитатой из любимой книги Маши.'},
            attention: {score: 3, text: 'Небольшая вещь, которая пригодится Маше уже в следующей поездке.'},
          },
          check: 'Поместятся ли в чехол книги, которые Маша берёт с собой.',
        },
        {
          id: 'light',
          title: 'Лампа-прищепка для чтения',
          photo: 'light',
          alt: 'Бордовая лампа-прищепка на гибкой ножке',
          price: 1400,
          historyLabel: 'лампу-прищепку',
          fit: {
            'on-the-move': {
              score: 3,
              text: 'В вечерней поездке Маша сможет закрепить лампу на книге и направить свет прямо на страницы.',
            },
            'dim-light': {
              score: 5,
              text: 'Перед сном Маша сможет почитать в постели, не включая верхний свет. Лампа крепится к самой книге.',
            },
            'at-table': {
              score: 3,
              text: 'Лампа крепится к обложке и освещает страницы. Даже на маленьком столе останется место для блокнота.',
            },
          },
          occasions: {
            birthday: {score: 2, text: 'К лампе можно приложить поздравление на закладке для книги, которую Маша сейчас читает.'},
            attention: {score: 2, text: 'Так можно показать, что вы замечаете, где и когда Маша любит читать.'},
          },
          check: 'Легко ли отрегулировать яркость и не слишком ли тяжёлый зажим для мягкой обложки.',
        },
        {
          id: 'stand',
          title: 'Складная подставка для книги',
          photo: 'stand',
          alt: 'Складная деревянная подставка для книги',
          price: 2300,
          historyLabel: 'подставку для книги',
          fit: {
            'on-the-move': noMatch,
            'dim-light': noMatch,
            'at-table': {
              score: 5,
              text: 'За столом Маша сможет поставить книгу под удобным углом. Подставка удержит страницы, пока она делает заметки.',
            },
          },
          occasions: {
            birthday: {score: 3, text: 'Ко дню рождения можно поставить на подставку открытку с пожеланием и завернуть их вместе.'},
            attention: {score: 1, text: 'Так можно сделать любимое место для чтения чуть удобнее.'},
          },
          check: 'Удержат ли зажимы толстую книгу и можно ли менять угол наклона.',
        },
      ],
    },
    colleague: {
      clues: [
        {id: 'coffee', label: 'Любит кофе'},
        {id: 'home-brew', label: 'Заваривает кофе дома'},
        {id: 'cafes', label: 'Часто заходит в кофейни'},
        {id: 'sweet-tooth', label: 'Любит сладкое к кофе'},
      ],
      baselineHistory: 'Кружку коллеге уже дарили.',
      gifts: [
        {
          id: 'drip',
          title: 'Набор дрип-кофе',
          photo: 'drip',
          alt: 'Порционный фильтр с кофе и крафтовые пакетики',
          price: 950,
          historyLabel: 'дрип-кофе',
          fit: {
            coffee: {
              score: 4,
              text: 'Если любимый сорт неизвестен, можно подарить несколько на пробу. Для заваривания хватит кружки и горячей воды.',
            },
            'home-brew': {
              score: 5,
              text: 'Дома коллега сможет заваривать по одной порции и сравнивать сорта. Для этого хватит кружки и горячей воды.',
            },
            cafes: {
              score: 3,
              text: 'Поищите дрип-пакеты в любимой кофейне коллеги. Знакомый кофе она сможет заварить и в офисе.',
            },
            'sweet-tooth': {
              score: 3,
              text: 'К любимому десерту коллега сможет попробовать разный кофе и выбрать самое удачное сочетание.',
            },
          },
          occasions: {
            birthday: {score: 1, text: 'На день рождения можно собрать дегустацию из нескольких сортов в одной коробке.'},
            attention: {score: 3, text: 'Можно угостить коллегу кофе в перерыве и оставить ей пару пакетиков на потом.'},
          },
          check: 'Есть ли в наборе разные сорта и пьёт ли коллега кофе с кофеином.',
        },
        {
          id: 'voucher',
          title: 'Сертификат в кофейню',
          photo: 'voucher',
          alt: 'Бордовая подарочная карта рядом с чашкой кофе',
          price: 2000,
          historyLabel: 'сертификат в кофейню',
          fit: {
            coffee: {
              score: 4,
              text: 'Любимый сорт можно не угадывать. Коллега сама выберет напиток в кофейне.',
            },
            'home-brew': {
              score: 3,
              text: 'Выберите кофейню, где сертификатом можно оплатить зёрна. Коллега сама подберёт сорт и помол для дома.',
            },
            cafes: {
              score: 5,
              text: 'Коллега и так часто заходит в кофейни. В следующий раз она сможет взять любимый напиток за ваш счёт.',
            },
            'sweet-tooth': {
              score: 4,
              text: 'Если сертификат действует на всё меню, коллега сама выберет и напиток, и десерт к нему.',
            },
          },
          occasions: {
            birthday: {score: 3, text: 'Ко дню рождения можно вложить сертификат в открытку с приглашением выпить кофе вместе.'},
            attention: {score: 1, text: 'Так вы угостите коллегу кофе, даже если у вас разные графики.'},
          },
          check: 'Удобно ли добираться до кофейни, сколько действует сертификат и что им можно оплатить.',
        },
        {
          id: 'chocolate',
          title: 'Шоколад к кофе',
          photo: 'chocolate',
          alt: 'Две плитки шоколада в бумажной упаковке',
          price: 1100,
          historyLabel: 'шоколад к кофе',
          fit: {
            coffee: {
              score: 3,
              text: 'Кофе коллега выберет сама, а вы предложите попробовать с ним шоколад с разным содержанием какао.',
            },
            'home-brew': {
              score: 3,
              text: 'К привычному домашнему кофе можно добавить две дольки разного шоколада и сравнить, как меняется вкус напитка.',
            },
            cafes: noMatch,
            'sweet-tooth': {
              score: 5,
              text: 'Коллега любит сладкое к кофе. С парой плиток разного шоколада она сможет устроить маленькую дегустацию.',
            },
          },
          occasions: {
            birthday: {score: 2, text: 'Ко дню рождения можно собрать небольшой набор из двух сортов шоколада.'},
            attention: {score: 2, text: 'Шоколад можно вручить к ближайшему перерыву на кофе.'},
          },
          check: 'Состав шоколада и наличие орехов, молока или других аллергенов.',
        },
      ],
    },
  };

  function rank(scenarioKey, {clue, occasion, budget, excluded} = {}) {
    const scenario = Object.hasOwn(scenarios, scenarioKey) ? scenarios[scenarioKey] : null;
    const validClue = scenario?.clues.some(option => option.id === clue);
    const validOccasion = occasion === 'birthday' || occasion === 'attention';
    const priceLimit = Number(budget);

    if (!validClue || !validOccasion || !Number.isFinite(priceLimit) || priceLimit <= 0) {
      return [];
    }

    const alreadyGiven = new Set(Array.isArray(excluded) ? excluded : []);
    const score = gift => gift.fit[clue].score * 2 + gift.occasions[occasion].score;

    return scenario.gifts
      .filter(gift => gift.fit[clue].score > 0 && gift.price <= priceLimit && !alreadyGiven.has(gift.id))
      .sort((a, b) => score(b) - score(a) || a.price - b.price);
  }

  window.imennoQuizDemo = {scenarios, rank};
})();
