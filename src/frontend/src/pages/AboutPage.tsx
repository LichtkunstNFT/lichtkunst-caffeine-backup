import { motion } from "motion/react";

export function AboutPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 py-16 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="heading-display text-2xl sm:text-3xl text-foreground uppercase mb-8 text-glow-amber tracking-[0.18em]">
          Über den Künstler
        </h1>

        <div className="space-y-6 font-body text-muted-foreground leading-relaxed text-sm sm:text-base">
          <p>
            <span className="text-foreground font-medium">Istvan Seidel</span>{" "}
            bewegt sich zwischen den Welten — zwischen Licht und Schatten,
            zwischen dem Sichtbaren und dem, was jenseits der Wahrnehmung liegt.
            Als Lichtkünstler erforscht er die verborgenen Strukturen, die allem
            Lebendigen zugrunde liegen.
          </p>

          <p>
            Seine Arbeit wurzelt in den großen Farbdenkern der Geschichte: In
            Goethes Überzeugung, dass Farbe kein physikalisches Phänomen ist,
            sondern ein lebendiges Wechselspiel zwischen Licht, Dunkel und dem
            menschlichen Auge. In Schopenhauers Erkenntnis, dass Farbe eine
            Aktivität der Netzhaut ist — ein subjektiver Akt der Wahrnehmung,
            der Wirklichkeit erst erschafft.
          </p>

          <p>
            Ideologisch steht Seidel{" "}
            <span className="text-foreground/80 italic">Walter Russell</span>{" "}
            nahe, der Licht nicht als bloße Strahlung verstand, sondern als
            universelle Schöpfungskraft — den Atem des Kosmos, aus dem alle Form
            entsteht. Und er teilt den visionären Impuls von{" "}
            <span className="text-foreground/80 italic">Otto Piene</span>,
            dessen Sky Art den Himmel selbst zur Leinwand machte und Licht in
            den öffentlichen Raum entließ.
          </p>

          <p>
            Aus diesen Lichtkunstphänomenen — vergänglich, einmalig, nie
            wiederholbar — entstehen einzigartige NFTs: digitale Zeugnisse eines
            Moments, in dem Licht sich selbst porträtiert hat. Jedes Werk ist
            ein Atemzug aus Licht, auf der ICP-Blockchain verewigt nach dem{" "}
            <span className="text-accent">ICRC-7</span>-Standard.
          </p>

          <p className="text-foreground/50 italic text-xs pt-4 border-t border-border/30">
            Wer er ist, verrät sein Werk. Mehr braucht es nicht.
          </p>
        </div>

        {/* Influences */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: "Goethe", role: "Farbenlehre" },
            { name: "Schopenhauer", role: "Wahrnehmung" },
            { name: "Walter Russell", role: "Licht & Kosmos" },
            { name: "Otto Piene", role: "Sky Art" },
          ].map(({ name, role }) => (
            <div
              key={name}
              className="bg-card/50 border border-border/30 rounded p-3 text-center"
            >
              <p className="heading-serif text-xs text-foreground/80">{name}</p>
              <p className="text-[0.6rem] text-muted-foreground/50 uppercase tracking-widest mt-1">
                {role}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
