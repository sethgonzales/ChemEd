import Card from '~/components/card';
import { GAMES, SIMULATIONS, SITE } from '~/constants';

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      {/* what ChemEd is, in the words people search for */}
      <p className="max-w-3xl text-sm text-white">{SITE.summary}</p>
      {/* the games first, wide doors: two to a row, three on wide screens */}
      <section
        aria-label="Games"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        {GAMES.map((game) => (
          <Card
            key={game.path}
            wide
            title={game.title}
            color={game.color}
            art={game.art}
            ready={game.ready}
            href={game.path}
          />
        ))}
      </section>
      <section
        aria-label="Simulations"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {SIMULATIONS.map((simulation) => (
          <Card
            key={simulation.path}
            title={simulation.title}
            color={simulation.color}
            art={simulation.art}
            ready={simulation.ready}
            href={simulation.path}
          />
        ))}
      </section>
    </div>
  );
}
