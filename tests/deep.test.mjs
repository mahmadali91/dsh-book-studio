import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, mkdir, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  normalizeGenre,
  parseFrontMatter,
  extractWikilinks,
  newDeepPack,
  checkDeepPack,
  parseDeepCli,
  countWords,
} from '../scripts/deep.mjs';

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-deep-test-'));
  try { return await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

const FENCE = '```';
const EXTRA_ANALYSIS = 'Дополнительный контекст. Книга соединяет исследовательский взгляд с практическими инструкциями. Автор предлагает проверить утверждения на собственном опыте: выбрать короткий эпизод, описать наблюдение, отделить факт от интерпретации и сформулировать следующий вопрос. Такой подход превращает чтение в исследование, а не в пересказ. Важно различать уверенность автора и силу доказательств: громкое утверждение не становится проверенным только потому, что оно повторяется в нескольких главах. В таблице доказательств отмечается, откуда взято наблюдение, какой оно имеет тип и насколько надёжен вывод. Критический взгляд нужен не для того, чтобы отвергнуть книгу, а для того, чтобы понять, где её модель работает, а где требует поправок. Читателю полезно выписать одно возражение к каждой ключевой идее и затем проверить, отвечает ли на него автор. Наконец, хороший разбор всегда заканчивается действием: вопросом, который можно исследовать, или маленьким экспериментом, который можно провести уже сегодня. Поэтому итоговые вопросы сформулированы так, чтобы их можно было обсудить с другом или проверить на следующей встрече книжного клуба. Этот отчёт не претендует на единственную трактовку: он показывает путь от текста к осознанному выводу и приглашает читателя продолжить разговор.';
const AUTHOR = 'Иван Автор';
const TITLE = 'Книга-пример';

function analysisText(genre) {
  const fm = ['---', 'tags: [book, deep-analysis, ' + genre + ']', 'author: "' + AUTHOR + '"', 'status: ready', 'genre: ' + genre, 'book: "' + TITLE + '"', '---', ''].join('\n');
  if (genre === 'fiction') {
    return fm + [
      '# Книга-пример — глубокий разбор',
      '',
      '## Главная тема',
      'Роман исследует выбор между долгом и свободой. Героиня ищет собственный путь, но каждое решение усиливает конфликт с семьёй. Автор показывает, что взросление невозможно без потери прежних представлений о себе. Тема раскрывается через повторяющиеся сцены прощания, письма и возвращения домой.',
      '',
      '## Арки персонажей',
      '| Героиня | Мотивация | Конфликт | Трансформация | Где |',
      '|---|---|---|---|---|',
      '| Анна | свобода | семья | учится говорить нет | глава 2, стр. 47 |',
      '',
      '## Символы и мотивы',
      'Письма, дорога и закрытая дверь повторяются на протяжении всей книги. Они обозначают несбывшиеся обещания и страх перед выбором. Каждый символ получает новое значение в финале.',
      '',
      '## Композиция и подтекст',
      'Роман построен как три письма. Повествование от первого лица скрывает мотивы героини и заставляет читателя пересматривать ранние события. Подтекст строится на молчании и недосказанности, поэтому финал звучит двусмысленно.',
      '',
      '## Темы',
      'Свобода, память и ответственность оказываются связаны. Автор не даёт готового ответа, а показывает цену каждого выбора. Психологическая глубина достигается через внутренний монолог.',
      '',
      '## Доказательная база',
      '| Наблюдение | Цитата или сцена | Где |',
      '|---|---|---|',
      '| Дорога — символ выбора | сцена возвращения | глава 2, стр. 47 |',
      '',
      '## Активные вопросы',
      '1. Почему Анна боится письма?',
      '2. Что означает закрытая дверь?',
      '3. Зачем автор меняет рассказчика?',
      '4. Чего не замечает героиня?',
      '5. Какой выбор был бы другим?',
      '',
      '## Связи',
      '- [[map|Карта]]',
      '- [[Идея 1]]',
      '- [[Идея 2]]',
      '- [[Идея 3]]',
      '',
      '## Следующий шаг',
      '- Перечитайте главу 2 и сравните с финалом.',
      '- Напишите альтернативный финал.',
      '',
      '## Дополнительный контекст',
      '',
      EXTRA_ANALYSIS,
    ].join('\n');
  }
  return fm + [
    '# Книга-пример — глубокий разбор',
    '',
    '## Главная гипотеза',
    'Главная гипотеза книги: ясная структура убеждает сильнее громких слов. Автор утверждает, что оратор должен понимать аудиторию, формулировать одну мысль и подкреплять её примерами. Эти тезисы связаны между собой и образуют практический метод. Книга объясняет не отдельные приёмы, а последовательность подготовки выступления, поэтому читатель может применить её сразу.',
    '',
    '## Карта аргумента',
    'Сначала автор разбирает потребности слушателей, затем показывает, как выбрать центральный тезис, построить каркас из трёх блоков и наполнить его риторическими приёмами. В финале речь идёт о наглядности, репетиции и работе с вопросами. Каждая глава опирается на предыдущую.',
    '',
    '## Доказательная база',
    '| Утверждение | Доказательство автора | Где в книге | Тип | Уверенность |',
    '|---|---|---|---|---|',
    '| Аудитория определить важнее, чем формулировку | пример публичного выступления | глава 1, стр. 12 | пример | высокая |',
    '| Один тезис упрощает понимание | сравнение двух речей | глава 4, стр. 78 | вывод автора | средняя |',
    '',
    '## Фреймворки, модели и чек-листы',
    'Семь шагов подготовки: исследовать аудиторию, сформулировать тему, выстроить структуру, переписать мысль с приёмами, подготовить визуал, отрепетировать и продумать ответы на вопросы. Чек-лист: одна мысль, три блока, пауза перед главным, короткие фразы, зрительный контакт, ясный призыв.',
    '',
    '## Критика и ограничения',
    'Автор опирается на истории успеха и редко показывает неудачные выступления. Разные советы иногда конкурируют между собой, а культурные различия аудитории почти не учитываются. Главы про язык тела опираются на наблюдения, а не на сильные исследования. Эти ограничения не отменяют пользу метода, но требуют осторожности.',
    '',
    '## Что не подтверждено',
    'Утверждение, что определённый темп гарантирует успех у любой аудитории, не подтверждено данными. Остальные ключевые советы подкреплены примерами из текста.',
    '',
    '## Активные вопросы',
    '1. Как бы вы объяснили гипотезу книги своими словами?',
    '2. Почему автор начинает с аудитории?',
    '3. Где доказательства слабее всего?',
    '4. Как применить первый шаг к вашему выступлению?',
    '5. С какой идеей книги вы не согласны?',
    '',
    '## Связи',
    '- [[map|Карта]]',
    '- [[Идея 1]]',
    '- [[Идея 2]]',
    '- [[Идея 3]]',
    '- [[Идея 4]]',
    '- [[Идея 5]]',
    '- [[Идея 6]]',
    '- [[Идея 7]]',
    '',
    '## Следующий шаг',
    '- Перескажите главу 1 без книги.',
    '- Найдите ещё один пример на тезис.',
    '- Сравните с другим руководством по публичной речи.',
    '',
    '## Дополнительный контекст',
    '',
    EXTRA_ANALYSIS,
  ].join('\n');
}

function mapText(genre) {
  return ['---', 'tags: [book, map, ' + genre + ']', 'author: "' + AUTHOR + '"', 'status: ready', '---', '', '# Карта', '', FENCE + 'mermaid', 'mindmap', '  root((Книга-пример))', '    Аудитория', '      Одна мысль', '    Структура', '      Три блока', '    Репетиция', '      Паузы', FENCE, '', '[[analysis|Разбор]]'].join('\n');
}

function noteText(i) {
  return ['---', 'tags: [book, idea, nonfiction]', 'author: "' + AUTHOR + '"', 'status: ready', 'source: "' + TITLE + '"', '---', '', '# Идея ' + i, '', 'Это атомарная идея номер ' + i + ': она объясняет один принцип книги своими словами. Автор показывает, что слушатель важнее самовыражения оратора, и подтверждает это примером из главы 1. Связь с другими принципами помогает понять общий метод и границы его применения. Практический вывод: проверьте идею на коротком выступлении.', '', '> Пример из книги, глава 1.', '', '**Связи:** [[analysis|Разбор]] · [[Идея ' + ((i % 7) + 1) + ']] · [[Идея ' + (((i + 1) % 7) + 1) + ']]'].join('\n');
}

async function writeValidPack(dir, genre = 'nonfiction') {
  await newDeepPack(dir, { title: TITLE, author: AUTHOR, genre, force: true });
  await writeFile(join(dir, 'analysis.md'), analysisText(genre), 'utf8');
  await writeFile(join(dir, 'map.md'), mapText(genre), 'utf8');
  await writeFile(join(dir, 'reading-plan.md'), ['---', 'tags: [book, reading-plan]', 'author: "' + AUTHOR + '"', 'status: done', '---', '', '- [x] Глава 1', '- [x] Глава 2'].join('\n'), 'utf8');
  for (let i = 1; i <= 10; i++) await writeFile(join(dir, 'notes', 'Идея ' + i + '.md'), noteText(i), 'utf8');
}

test('deep parser helpers: genre, frontmatter and wikilinks with aliases', () => {
  assert.equal(normalizeGenre('нон-фикшн'), 'nonfiction');
  assert.equal(normalizeGenre('художественная'), 'fiction');
  const fm = parseFrontMatter('---\ntags: [book, idea]\nauthor: "Иван"\nstatus: draft\n---\n# Текст\n');
  assert.equal(fm.fields.author, '"Иван"');
  assert.match(fm.body, /# Текст/);
  assert.equal(parseFrontMatter('нет frontmatter'), null);
  const links = extractWikilinks('[[analysis|Разбор]] [[Идея 1#frag]] [[map]] [[...]]');
  assert.deepEqual(links.map(x => x.target), ['analysis', 'Идея 1', 'map']);
  assert.ok(countWords('Раз, два, три — проверка.') >= 4);
});

test('deep.mjs new scaffolds genre-specific files and check fails until placeholders are filled', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'deep');
    const r = await newDeepPack(target, { title: TITLE, author: AUTHOR, genre: 'nonfiction' });
    assert.equal(r.genre, 'nonfiction');
    const entries = await readdir(target);
    assert.ok(entries.includes('analysis.md') && entries.includes('map.md') && entries.includes('reading-plan.md'));
    const analysis = await readFile(join(target, 'analysis.md'), 'utf8');
    assert.match(analysis, /## Главная гипотеза/);
    assert.match(analysis, /## Критика и ограничения/);
    const report = await checkDeepPack(target);
    assert.equal(report.ok, false);
    assert.ok(report.errors.some(e => e.includes('заглушки')));
    assert.ok(report.errors.some(e => e.includes('10')));
    await writeFile(join(dir, 'pair.txt'), 'x');
    await assert.rejects(() => newDeepPack(target, { title: TITLE, author: AUTHOR }), /уже существует/);
  });
});

test('valid nonfiction deep pack passes check with 10 atomic notes, wiki links and Mermaid', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'deep');
    await writeValidPack(target, 'nonfiction');
    const r = await checkDeepPack(target);
    assert.equal(r.ok, true, r.errors.join(' | '));
    assert.equal(r.stats.notes, 10);
    assert.ok(r.stats.analysisWords >= 350, String(r.stats.analysisWords));
    assert.ok(r.stats.wikiLinks >= 14);
    assert.ok(r.stats.mermaidLines >= 8);
    assert.ok(r.warnings.every(w => w.includes('1200')), r.warnings.join(' | '));
  });
});

test('valid fiction deep pack passes check with its own analytical sections', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'deep');
    await writeValidPack(target, 'fiction');
    const r = await checkDeepPack(target);
    assert.equal(r.ok, true, r.errors.join(' | '));
    assert.ok(r.stats.analysisWords >= 350, String(r.stats.analysisWords));
  });
});

test('deep check catches missing frontmatter, wrong sections, broken Mermaid, missing links and short notes', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'deep');
    await writeValidPack(target, 'nonfiction');
    const analysis = await readFile(join(target, 'analysis.md'), 'utf8');
    await writeFile(join(target, 'analysis.md'), analysis.replace('## Критика и ограничения', '## Похвала автору'), 'utf8');
    let r = await checkDeepPack(target);
    assert.ok(r.errors.some(e => e.includes('Критика и ограничения')));
    await writeFile(join(target, 'analysis.md'), analysis, 'utf8');

    await writeFile(join(target, 'map.md'), '---\ntags: [book, map]\nauthor: X\nstatus: done\n---\n' + FENCE + 'mermaid\npie\n  "a": 1\n' + FENCE, 'utf8');
    r = await checkDeepPack(target);
    assert.ok(r.errors.some(e => e.includes('Mermaid')));
    await writeFile(join(target, 'map.md'), mapText('nonfiction'), 'utf8');

    await writeFile(join(target, 'notes', 'Идея 1.md'), '# Без YAML и ссылок\n\nОчень короткий текст без связей и без нужного количества слов.', 'utf8');
    r = await checkDeepPack(target);
    assert.ok(r.errors.some(e => e.includes('notes/Идея 1.md') && e.includes('frontmatter')));
    assert.ok(r.errors.some(e => e.includes('notes/Идея 1.md') && e.includes('wikilink')));
    await writeFile(join(target, 'notes', 'Идея 1.md'), noteText(1), 'utf8');

    await writeFile(join(target, 'analysis.md'), analysis.replace(/\[\[Идея \d+\]\]/g, '[[Нет такой]]'), 'utf8');
    r = await checkDeepPack(target);
    assert.ok(r.errors.some(e => e.includes('не ведёт к заметке')));
    await writeFile(join(target, 'analysis.md'), analysis, 'utf8');
  });
});

test('deep CLI parser handles new/check flags and refuses unknown subcommands', () => {
  const a = parseDeepCli(['new', 'deep-x', '--title', 'Книга', '--author', 'Автор', '--genre', 'fiction', '--force']);
  assert.equal(a.command, 'new');
  assert.equal(a.dir, 'deep-x');
  assert.equal(a.force, true);
  assert.equal(a.opts.genre, 'fiction');
  const b = parseDeepCli(['check', 'deep-x', '--json']);
  assert.equal(b.command, 'check');
  assert.equal(b.json, true);
  assert.equal(b.dir, 'deep-x');
  assert.throws(() => parseDeepCli(['wat', 'x']), /Неизвестная подкоманда/);
});
