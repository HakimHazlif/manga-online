import {
  AGO,
  BASE_HOT_MANGA_NAMES,
  ENGAGEMENT,
  GROWTH_AGES,
  HOT_MANGA,
  RATING,
  RECENT_CHAPTERS,
  RECENT_COMMENTS,
  RECENT_POSTS,
  SECTION_TITLES,
  STAT_CARDS,
  STATUSES,
  TOP_MANGA,
} from '../../fixtures/dashboard';
import {
  panel,
  seedDashboard,
  textOf,
  visitDashboard,
  waitForSections,
} from '../../support/dashboard';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const STATS = 'section[aria-label="إحصائيات الموقع"]';

/** The six months ending with the month of `now`, as the API labels them. */
const lastSixMonths = (now: Date) =>
  [5, 4, 3, 2, 1, 0].map((back) =>
    new Date(now.getFullYear(), now.getMonth() - back, 1).toLocaleDateString(
      'en-US',
      { month: 'short', year: 'numeric' },
    ),
  );

const monthLabel = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

describe('Dashboard data', () => {
  let seededAt: Date;

  before(() => {
    seedDashboard().then((anchor) => {
      seededAt = new Date(anchor);
    });
  });

  beforeEach(() => {
    visitDashboard('full');
    waitForSections();
  });

  it('shows totals and the additions of the last 30 days', () => {
    cy.get(`${STATS} ul > li`).should(($cards) => {
      expect($cards).to.have.length(STAT_CARDS.length);

      STAT_CARDS.forEach(({ label, total, recent }, index) => {
        const $card = $cards.eq(index);

        expect(textOf($card.find('p').eq(0)), 'label').to.eq(label);
        expect(textOf($card.find('p').eq(1)), label).to.eq(total);
        expect(textOf($card.find('p').eq(2).find('bdi')), label).to.eq(recent);
      });
    });
  });

  it('shows the engagement totals and the average rating', () => {
    cy.get(`${STATS} dl > div`).should(($cells) => {
      expect($cells).to.have.length(ENGAGEMENT.length + 1);

      ENGAGEMENT.forEach(({ label, shown, exact }, index) => {
        const $cell = $cells.eq(index);

        expect(textOf($cell.find('dt')), 'label').to.eq(label);
        expect(textOf($cell.find('dd')), label).to.eq(shown);
        expect($cell.find('dd').attr('title'), label).to.eq(exact);
      });

      const $rating = $cells.eq(ENGAGEMENT.length);
      expect(textOf($rating.find('dd bdi'))).to.eq(RATING.average);
      expect(textOf($rating.find('dd span'))).to.eq(RATING.count);
    });
  });

  it('counts manga, chapters and users per month', () => {
    const months = lastSixMonths(seededAt);
    const countIn = (month: string, ages: number[]) =>
      ages.filter(
        (age) =>
          monthLabel(new Date(seededAt.getTime() - age * DAY - HOUR)) === month,
      ).length;
    const expected = months.map((month) => [
      month,
      String(countIn(month, GROWTH_AGES.manga)),
      String(countIn(month, GROWTH_AGES.chapters)),
      String(countIn(month, GROWTH_AGES.users)),
    ]);

    panel(SECTION_TITLES.growth)
      .find('tbody tr')
      .should(($rows) => {
        const rows = $rows
          .toArray()
          .map((row) =>
            Array.from(row.children, (cell) => (cell.textContent ?? '').trim()),
          );

        expect(rows).to.deep.eq(expected);
      });

    // the three charts: a labelled bar per month and the sum of the six months
    panel(SECTION_TITLES.growth)
      .find('figure')
      .should(($figures) => {
        expect($figures).to.have.length(3);

        [1, 2, 3].forEach((column, index) => {
          const $figure = $figures.eq(index);
          const sum = expected.reduce(
            (total, row) => total + Number(row[column]),
            0,
          );

          expect(textOf($figure.find('figcaption bdi'))).to.eq(`+${sum}`);
          expect(
            $figure
              .find('button')
              .toArray()
              .map((bar) => bar.getAttribute('aria-label')),
          ).to.deep.eq(expected.map((row) => `${row[0]}: ${row[column]}`));
        });
      });
  });

  it('lists the hot manga newest first, with their statistics', () => {
    panel(SECTION_TITLES.hot)
      .find('li')
      .should(($cards) => {
        const names = $cards
          .toArray()
          .map((card) => textOf(Cypress.$(card).find('h3 a')));

        expect(names).to.deep.eq([
          ...HOT_MANGA.map(({ name }) => name),
          ...BASE_HOT_MANGA_NAMES,
        ]);

        HOT_MANGA.forEach((manga, index) => {
          const $card = $cards.eq(index);

          expect($card.find('h3 a').attr('href')).to.eq(
            `/manga/${manga.slug}/sub/chapters?mangaId=${manga.id}`,
          );
          expect(textOf($card.find('h3 span'))).to.eq(`(${manga.year})`);
          // rating, bookmarks, favorites
          expect(
            $card
              .find('h3')
              .parent()
              .next()
              .children()
              .toArray()
              .map((stat) => textOf(Cypress.$(stat))),
            manga.name,
          ).to.deep.eq([manga.rating, manga.bookmarks, manga.favorites]);
        });
      });
  });

  it('ranks the five most viewed manga', () => {
    panel(SECTION_TITLES.top)
      .find('ol > li')
      .should(($rows) => {
        expect($rows).to.have.length(TOP_MANGA.length);

        TOP_MANGA.forEach(({ name, slug, views }, index) => {
          const $row = $rows.eq(index);
          const [$name, $views] = [
            $row.find('bdi').eq(0),
            $row.find('bdi').eq(1),
          ];

          expect(textOf($name)).to.eq(name);
          expect(textOf($views), name).to.eq(views);
          expect($row.find('a').attr('href')).to.eq(
            `/manga/${slug}/sub/chapters`,
          );
        });
      });
  });

  it('breaks the manga down by status', () => {
    panel(SECTION_TITLES.statuses)
      .find('li')
      .should(($rows) => {
        expect($rows.toArray().map((row) => textOf(Cypress.$(row)))).to.deep.eq(
          STATUSES.map(
            ({ label, count, share }) => `${label}${count} · ${share}`,
          ),
        );
      });
  });

  it('lists the five newest chapters with their manga', () => {
    panel(SECTION_TITLES.chapters)
      .find('li')
      .should(($rows) => {
        expect($rows).to.have.length(RECENT_CHAPTERS.length);

        RECENT_CHAPTERS.forEach((chapter, index) => {
          const $row = $rows.eq(index);
          const [number, manga, title] = $row
            .find('bdi')
            .toArray()
            .map((element) => textOf(Cypress.$(element)));

          expect(number).to.eq(`#${chapter.number}`);
          expect(manga).to.eq(chapter.manga);
          expect(title).to.eq(chapter.title);
          expect(textOf($row)).to.include(AGO[chapter.days]);
          expect($row.find('a').attr('href')).to.eq(
            `/manga/${chapter.slug}/chapter-${chapter.number}/1`,
          );
        });
      });
    panel(SECTION_TITLES.chapters).should('not.contain', 'Sixth Newest');
  });

  it('lists the five newest comments of all three sources', () => {
    panel(SECTION_TITLES.comments)
      .find('li')
      .should(($rows) => {
        expect($rows).to.have.length(RECENT_COMMENTS.length);

        RECENT_COMMENTS.forEach((comment, index) => {
          const $row = $rows.eq(index);

          expect(textOf($row.find('bdi'))).to.eq(comment.user);
          expect(textOf($row.find('p'))).to.eq(comment.content);
          expect(textOf($row.find('bdi').next())).to.eq(comment.source);
          expect(textOf($row)).to.include(AGO[comment.days]);
        });
      });
    panel(SECTION_TITLES.comments)
      .should('not.contain', 'Sixth newest comment')
      .and('not.contain', 'An old manga comment');
  });

  it('lists the five newest posts with author, manga and comment count', () => {
    panel(SECTION_TITLES.posts)
      .find('li')
      .should(($rows) => {
        expect($rows).to.have.length(RECENT_POSTS.length);

        RECENT_POSTS.forEach((post, index) => {
          const $row = $rows.eq(index);

          expect(textOf($row.find('h3'))).to.eq(post.title);
          expect(textOf($row.find('bdi').eq(0))).to.eq(post.user);
          expect(textOf($row)).to.include(AGO[post.days]);
          expect(textOf($row.find('.sr-only').parent())).to.eq(
            `${post.comments}تعليق`,
          );

          if (post.manga) {
            expect(textOf($row.find('a'))).to.eq(post.manga);
            expect($row.find('a').attr('href')).to.eq(
              `/manga/${post.manga.toLowerCase().replace(' ', '-')}/sub/chapters`,
            );
          } else {
            expect($row.find('a')).to.have.length(0);
          }
        });
      });
    panel(SECTION_TITLES.posts).should('not.contain', 'Sixth newest post');
  });
});
